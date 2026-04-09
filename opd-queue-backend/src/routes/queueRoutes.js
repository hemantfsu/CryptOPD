// ============================================================
// src/routes/queueRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/queueController');

// Queue status is readable by any authenticated user
router.get('/:department/status', authenticate, ctrl.status);
router.get('/:department/waiting', authenticate, ctrl.waiting);

// Queue mutations require doctor or admin role
router.post('/:department/call-next', authenticate, authorize('doctor'), ctrl.callNext);
router.post('/complete/:tokenId', authenticate, authorize('doctor'), ctrl.complete);
router.post('/skip/:tokenId', authenticate, authorize('doctor'), ctrl.skip);
router.post('/:department/pause', authenticate, authorize('doctor', 'admin'), ctrl.pause);
router.post('/:department/resume', authenticate, authorize('doctor', 'admin'), ctrl.resume);

module.exports = router;
