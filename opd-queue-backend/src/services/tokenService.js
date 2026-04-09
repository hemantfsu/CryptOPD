// ============================================================
// src/services/tokenService.js — Concurrency-safe token generation
// ============================================================
// Token format: {DEPT}-{NNN}  (e.g., GEN-001, CAR-015)
//
// CONCURRENCY STRATEGY:
// Uses PostgreSQL advisory locks scoped to department + date
// to prevent duplicate tokens even under high concurrency.
// ============================================================

/**
 * Generate the next token for a department.
 * MUST be called within an existing database transaction (client).
 *
 * @param {Object} client - PostgreSQL transaction client
 * @param {string} department - Department code (GEN, CAR, ORT)
 * @returns {string} New token (e.g., 'GEN-001')
 */
async function generateToken(client, department) {
  // Advisory lock key: hash of department + today's date
  // This serializes token generation per department per day
  const lockKey = hashLockKey(department);
  await client.query('SELECT pg_advisory_xact_lock($1)', [lockKey]);

  // Find the highest token number for this department today
  const result = await client.query(
    `SELECT MAX(CAST(SPLIT_PART(token, '-', 2) AS INTEGER)) as max_num
     FROM queue_entries
     WHERE department = $1
       AND DATE(registered_at) = CURRENT_DATE`,
    [department]
  );

  const nextNum = (result.rows[0].max_num || 0) + 1;
  const token = `${department}-${String(nextNum).padStart(3, '0')}`;

  return token;
}

/**
 * Generate a deterministic lock key from department string.
 * PostgreSQL advisory locks require bigint keys.
 */
function hashLockKey(department) {
  // Simple deterministic mapping: DEPT code → unique integer
  const deptMap = { GEN: 1, CAR: 2, ORT: 3 };
  const deptNum = deptMap[department] || 99;

  // Combine with today's date for daily scoping
  const today = new Date();
  const dateNum = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

  return dateNum * 100 + deptNum; // e.g., 2026040901 for GEN on 2026-04-09
}

module.exports = { generateToken };
