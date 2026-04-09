// ============================================================
// src/routes/doctorRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/doctorController');

// Public
router.post('/login', ctrl.login);

// Protected (doctor only)
router.get('/me', authenticate, authorize('doctor'), ctrl.getProfile);
router.post('/no-show/:tokenId', authenticate, authorize('doctor'), ctrl.handleNoShow);
router.post('/override/:tokenId', authenticate, authorize('doctor'), ctrl.handleOverride);

module.exports = router;
