// ============================================================
// src/routes/adminRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/adminController');

// Public
router.post('/login', ctrl.login);

// Protected (admin only)
router.get('/stats', authenticate, authorize('admin'), ctrl.getStats);
router.get('/doctors', authenticate, authorize('admin'), ctrl.getDoctors);
router.post('/doctors', authenticate, authorize('admin'), ctrl.addDoctor);
router.put('/doctors/:id', authenticate, authorize('admin'), ctrl.updateDoctor);
router.delete('/doctors/:id', authenticate, authorize('admin'), ctrl.deleteDoctor);
router.post('/queues/pause-all', authenticate, authorize('admin'), ctrl.pauseAllQueues);
router.post('/queues/resume-all', authenticate, authorize('admin'), ctrl.resumeAllQueues);

module.exports = router;
