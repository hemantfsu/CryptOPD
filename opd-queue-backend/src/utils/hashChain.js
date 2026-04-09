// ============================================================
// src/utils/hashChain.js — SHA-256 cryptographic hash computation
// ============================================================
// This is the mathematical core of the audit chain.
//
// Hash formula:
//   current_hash = SHA256( action + token + user_id + timestamp + JSON(details) + previous_hash )
//
// Properties:
//   - Deterministic: same input always produces same hash
//   - Chained: each hash depends on all previous hashes via previous_hash
//   - Tamper-evident: changing ANY field in ANY entry breaks the chain
// ============================================================

const crypto = require('crypto');

/**
 * Compute SHA-256 hash for an audit log entry.
 * This is a PURE FUNCTION — no side effects, no DB calls.
 *
 * @param {Object} entry - The audit log data
 * @param {string} entry.action - Action type (e.g., PATIENT_REGISTERED)
 * @param {string|null} entry.token - Queue token (e.g., GEN-001)
 * @param {string} entry.user_id - UUID of the acting user
 * @param {string} entry.timestamp - ISO timestamp string
 * @param {Object} entry.details - Action metadata
 * @param {string} previousHash - Hash of the previous log entry
 * @returns {string} 64-character hex SHA-256 hash
 */
/**
 * Recursively sort object keys for canonical JSON representation.
 * This ensures JSONB key reordering doesn't break the hash.
 */
function sortObject(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sortObject);
  return Object.keys(obj)
    .sort()
    .reduce((sorted, key) => {
      sorted[key] = sortObject(obj[key]);
      return sorted;
    }, {});
}

function computeHash(entry, previousHash) {
  // Canonical payload — keys are explicitly ordered,
  // and details is sorted recursively to survive JSONB reordering
  const payload = JSON.stringify({
    action: entry.action,
    token: entry.token || '',
    user_id: entry.user_id,
    timestamp: entry.timestamp,
    details: sortObject(entry.details || {}),
    previous_hash: previousHash,
  });

  return crypto
    .createHash('sha256')
    .update(payload, 'utf8')
    .digest('hex');
}

module.exports = { computeHash };
