// ============================================================
// src/controllers/doctorController.js
// ============================================================
const db = require('../config/database');
const { comparePassword, signToken } = require('../services/authService');
const { markNoShow, emergencyOverride } = require('../services/queueService');
const { AppError } = require('../middleware/errorHandler');

/**
 * POST /api/doctors/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const result = await db.query(
      'SELECT * FROM doctors WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      throw new AppError('Invalid email or password.', 401);
    }

    const doctor = result.rows[0];
    const valid = await comparePassword(password, doctor.password_hash);

    if (!valid) {
      throw new AppError('Invalid email or password.', 401);
    }

    // Update status to available on login
    await db.query(
      `UPDATE doctors SET status = 'available' WHERE id = $1`,
      [doctor.id]
    );

    const token = signToken({
      id: doctor.id,
      role: 'doctor',
      name: doctor.name,
      department: doctor.department,
    });

    res.json({
      token,
      user: {
        id: doctor.id,
        name: doctor.name,
        email: doctor.email,
        department: doctor.department,
        role: 'doctor',
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/doctors/me
 */
async function getProfile(req, res, next) {
  try {
    const result = await db.query(
      'SELECT id, name, email, department, status, total_served, avg_consultation_time FROM doctors WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Doctor not found.', 404);
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/doctors/no-show/:tokenId
 */
async function handleNoShow(req, res, next) {
  try {
    const { tokenId } = req.params;
    const { reason } = req.body;
    const result = await markNoShow(tokenId, req.user.id, reason || 'Patient did not show up');
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/doctors/override/:tokenId
 */
async function handleOverride(req, res, next) {
  try {
    const { tokenId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      throw new AppError('Emergency reason is required.', 400);
    }

    const result = await emergencyOverride(tokenId, req.user.id, reason);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { login, getProfile, handleNoShow, handleOverride };
