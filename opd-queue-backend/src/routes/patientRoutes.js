// ============================================================
// src/routes/patientRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/patientController');

// Public routes (no auth required)
router.post('/login', ctrl.login);
router.post('/signup', ctrl.signup);

// Protected routes (patient auth required)
router.post('/register', authenticate, authorize('patient'), ctrl.registerForOPD);
router.post('/cancel', authenticate, authorize('patient'), ctrl.cancel);
router.post('/emergency', authenticate, authorize('patient'), ctrl.requestEmergency);
router.get('/dashboard', authenticate, authorize('patient'), ctrl.getDashboard);
router.get('/:tokenId/status', authenticate, ctrl.getStatus);
router.get('/:tokenId/queue-position', authenticate, ctrl.getQueuePosition);
router.get('/:tokenId/audit-trail', authenticate, ctrl.getAuditTrail);

module.exports = router;
