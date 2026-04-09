// ============================================================
// src/services/auditService.js — Cryptographic Audit Chain Manager
// ============================================================
// This service manages the append-only, hash-chained audit log.
//
// ALGORITHM:
// 1. Fetch the most recent audit log's current_hash
// 2. Compute new_hash = SHA256(action + token + user_id + timestamp + details + previous_hash)
// 3. Insert new audit log with previous_hash and current_hash
// 4. All operations run WITHIN the caller's transaction for atomicity
//
// VERIFICATION:
// Walk the entire chain from entry #1, recomputing each hash.
// If any recomputed hash doesn't match stored hash → chain is broken.
// ============================================================

const { computeHash } = require('../utils/hashChain');
const { GENESIS_HASH } = require('../utils/constants');

/**
 * Append a new entry to the audit chain.
 * MUST be called within an existing database transaction (client).
 *
 * @param {Object} client - PostgreSQL transaction client
 * @param {Object} params
 * @param {string} params.action - AUDIT_ACTIONS constant
 * @param {string|null} params.token - Queue token (nullable)
 * @param {string} params.userId - Acting user's UUID
 * @param {string} params.userRole - 'patient', 'doctor', or 'admin'
 * @param {Object} params.details - Action metadata
 * @returns {Object} The inserted audit log entry
 */
async function appendToChain(client, { action, token, userId, userRole, details = {} }) {
  // Step 1: Get the last entry's current_hash (this IS our previous_hash)
  const lastEntry = await client.query(
    'SELECT current_hash FROM audit_logs ORDER BY id DESC LIMIT 1'
  );

  const previousHash = lastEntry.rows.length > 0
    ? lastEntry.rows[0].current_hash
    : GENESIS_HASH;

  // Step 2: Build the entry and compute hash
  const timestamp = new Date().toISOString();

  const entry = {
    action,
    token,
    user_id: userId,
    timestamp,
    details,
  };

  const currentHash = computeHash(entry, previousHash);

  // Step 3: Insert into audit_logs
  const result = await client.query(
    `INSERT INTO audit_logs (action, token, user_id, user_role, details, timestamp, previous_hash, current_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [action, token, userId, userRole, JSON.stringify(details), timestamp, previousHash, currentHash]
  );

  return result.rows[0];
}

/**
 * Verify the entire audit chain.
 * Walks from entry #1 to the latest, recomputing each hash.
 *
 * @param {Object} db - Database query interface
 * @returns {Object} Verification result
 */
async function verifyChain(db) {
  // timestamp is stored as TEXT (exact ISO string), so no conversion needed
  const result = await db.query(
    'SELECT * FROM audit_logs ORDER BY id ASC'
  );

  const logs = result.rows;

  if (logs.length === 0) {
    return {
      valid: true,
      message: 'No audit logs to verify.',
      details: { totalEntries: 0, validEntries: 0, invalidEntries: 0 },
    };
  }

  let expectedPreviousHash = GENESIS_HASH;
  let invalidEntries = 0;
  let firstBrokenAt = null;

  for (let i = 0; i < logs.length; i++) {
    const log = logs[i];

    // Check 1: Does previous_hash match what we expect?
    if (log.previous_hash !== expectedPreviousHash) {
      invalidEntries++;
      if (!firstBrokenAt) {
        firstBrokenAt = {
          id: log.id,
          index: i,
          reason: 'previous_hash mismatch — chain link is broken',
          expected: expectedPreviousHash,
          actual: log.previous_hash,
        };
      }
    }

    // Check 2: Recompute the hash and verify
    const recomputed = computeHash({
      action: log.action,
      token: log.token,
      user_id: log.user_id,
      timestamp: log.timestamp,
      details: log.details,
    }, log.previous_hash);

    if (recomputed !== log.current_hash) {
      invalidEntries++;
      if (!firstBrokenAt) {
        firstBrokenAt = {
          id: log.id,
          index: i,
          reason: 'current_hash mismatch — data has been tampered with',
          expected: recomputed,
          actual: log.current_hash,
        };
      }
    }

    // Move to next link
    expectedPreviousHash = log.current_hash;
  }

  const valid = invalidEntries === 0;

  return {
    valid,
    message: valid
      ? `All ${logs.length} audit log entries verified successfully. Chain integrity confirmed.`
      : `Chain broken! ${invalidEntries} invalid entries detected.`,
    details: {
      totalEntries: logs.length,
      validEntries: logs.length - invalidEntries,
      invalidEntries,
      lastVerified: new Date().toISOString(),
      ...(firstBrokenAt && { firstBrokenAt }),
    },
  };
}

/**
 * Get audit logs with optional filters.
 */
async function getAuditLogs(db, filters = {}) {
  let query = 'SELECT * FROM audit_logs WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (filters.action) {
    query += ` AND action = $${paramIndex++}`;
    params.push(filters.action);
  }

  if (filters.token) {
    query += ` AND token = $${paramIndex++}`;
    params.push(filters.token);
  }

  if (filters.userId) {
    query += ` AND user_id = $${paramIndex++}`;
    params.push(filters.userId);
  }

  if (filters.from) {
    query += ` AND timestamp >= $${paramIndex++}`;
    params.push(filters.from);
  }

  if (filters.to) {
    query += ` AND timestamp <= $${paramIndex++}`;
    params.push(filters.to);
  }

  query += ' ORDER BY id DESC';

  if (filters.limit) {
    query += ` LIMIT $${paramIndex++}`;
    params.push(parseInt(filters.limit));
  }

  const result = await db.query(query, params);
  return result.rows;
}

/**
 * Get audit trail for a specific token.
 */
async function getTokenAuditTrail(db, token) {
  const result = await db.query(
    'SELECT * FROM audit_logs WHERE token = $1 ORDER BY id ASC',
    [token]
  );
  return result.rows;
}

module.exports = {
  appendToChain,
  verifyChain,
  getAuditLogs,
  getTokenAuditTrail,
};
