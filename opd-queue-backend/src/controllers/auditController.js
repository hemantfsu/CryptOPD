// ============================================================
// src/controllers/auditController.js
// ============================================================
const db = require('../config/database');
const { verifyChain, getAuditLogs, getTokenAuditTrail } = require('../services/auditService');

/**
 * GET /api/audit/logs
 */
async function getLogs(req, res, next) {
  try {
    const filters = {
      action: req.query.action,
      token: req.query.token,
      userId: req.query.userId,
      from: req.query.from,
      to: req.query.to,
      limit: req.query.limit || 100,
    };

    const logs = await getAuditLogs(db, filters);
    res.json(logs);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/audit/verify
 */
async function verify(req, res, next) {
  try {
    const result = await verifyChain(db);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/audit/token/:token
 */
async function getTokenTrail(req, res, next) {
  try {
    const { token } = req.params;
    const logs = await getTokenAuditTrail(db, token);
    res.json(logs);
  } catch (error) {
    next(error);
  }
}

module.exports = { getLogs, verify, getTokenTrail };
