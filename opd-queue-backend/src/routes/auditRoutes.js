// ============================================================
// src/routes/auditRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/auditController');

// Audit logs — admin only
router.get('/logs', authenticate, authorize('admin'), ctrl.getLogs);

// Verify chain — admin only
router.post('/verify', authenticate, authorize('admin'), ctrl.verify);

// Token trail — any authenticated user
router.get('/token/:token', authenticate, ctrl.getTokenTrail);

module.exports = router;
