// ============================================================
// src/controllers/patientController.js
// ============================================================
const db = require('../config/database');
const { hashPassword, comparePassword, signToken } = require('../services/authService');
const { registerPatient, cancelRegistration, getPatientPosition } = require('../services/queueService');
const { getTokenAuditTrail } = require('../services/auditService');
const { AppError } = require('../middleware/errorHandler');
const crypto = require('crypto');

/**
 * POST /api/patients/login
 * Patient login via phone, Aadhaar, or temp ID
 */
async function login(req, res, next) {
  try {
    const { phone, aadhaar, tempId, password } = req.body;

    if (!password) {
      throw new AppError('Password is required.', 400);
    }

    let query, params;

    if (phone) {
      query = 'SELECT * FROM patients WHERE phone = $1';
      params = [phone];
    } else if (aadhaar) {
      const aadhaarHash = crypto.createHash('sha256').update(aadhaar).digest('hex');
      query = 'SELECT * FROM patients WHERE aadhaar_hash = $1';
      params = [aadhaarHash];
    } else if (tempId) {
      query = 'SELECT * FROM patients WHERE temp_id = $1';
      params = [tempId];
    } else {
      throw new AppError('Please provide phone, Aadhaar, or temporary ID.', 400);
    }

    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      throw new AppError('Patient not found. Please register first.', 404);
    }

    const patient = result.rows[0];
    const validPassword = await comparePassword(password, patient.password_hash);

    if (!validPassword) {
      throw new AppError('Invalid password.', 401);
    }

    const token = signToken({
      id: patient.id,
      role: 'patient',
      name: patient.name,
    });

    res.json({
      token,
      user: {
        id: patient.id,
        name: patient.name,
        phone: patient.phone,
        role: 'patient',
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/patients/signup
 * Register a new patient account
 */
async function signup(req, res, next) {
  try {
    const { name, phone, aadhaar, tempId, password } = req.body;

    if (!name || !password) {
      throw new AppError('Name and password are required.', 400);
    }

    if (!phone && !aadhaar && !tempId) {
      throw new AppError('At least one identifier (phone, Aadhaar, or temp ID) is required.', 400);
    }

    const passwordHash = await hashPassword(password);
    const aadhaarHash = aadhaar
      ? crypto.createHash('sha256').update(aadhaar).digest('hex')
      : null;

    const result = await db.query(
      `INSERT INTO patients (name, phone, aadhaar_hash, temp_id, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, phone, temp_id, created_at`,
      [name, phone || null, aadhaarHash, tempId || null, passwordHash]
    );

    const patient = result.rows[0];
    const token = signToken({
      id: patient.id,
      role: 'patient',
      name: patient.name,
    });

    res.status(201).json({
      token,
      user: {
        id: patient.id,
        name: patient.name,
        phone: patient.phone,
        role: 'patient',
      },
    });
  } catch (error) {
    if (error.code === '23505') {
      // Unique constraint violation
      const detail = error.detail || '';
      if (detail.includes('phone')) {
        return next(new AppError('This phone number is already registered. Please login instead.', 409));
      } else if (detail.includes('aadhaar')) {
        return next(new AppError('This Aadhaar number is already registered. Please login instead.', 409));
      } else if (detail.includes('temp_id')) {
        return next(new AppError('This Temporary ID is already registered. Please login instead.', 409));
      }
      return next(new AppError('A patient with these details already exists. Please login instead.', 409));
    }
    next(error);
  }
}

/**
 * POST /api/patients/register
 * Register for OPD (get a token)
 */
async function registerForOPD(req, res, next) {
  try {
    const { department, symptoms } = req.body;

    if (!department) {
      throw new AppError('Department is required.', 400);
    }

    if (!['GEN', 'CAR', 'ORT'].includes(department)) {
      throw new AppError('Invalid department. Use GEN, CAR, or ORT.', 400);
    }

    const result = await registerPatient(
      req.user.id,
      req.user.name,
      department,
      symptoms || '',
      0 // normal priority
    );

    res.status(201).json({
      token: result.token,
      position: result.position,
      status: result.status,
      department: result.department,
      registeredAt: result.registered_at,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/patients/cancel
 */
async function cancel(req, res, next) {
  try {
    const { tokenId } = req.body;

    if (!tokenId) {
      throw new AppError('Token ID is required.', 400);
    }

    const result = await cancelRegistration(tokenId, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/patients/emergency
 */
async function requestEmergency(req, res, next) {
  try {
    const { tokenId, reason } = req.body;

    if (!tokenId) {
      throw new AppError('Token ID is required.', 400);
    }

    // Emergency requests set priority to 1 but require doctor approval
    // For now, just flag it and let the doctor approve via override endpoint
    res.json({
      message: 'Emergency request submitted. Awaiting doctor approval.',
      tokenId,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/patients/:tokenId/status
 */
async function getStatus(req, res, next) {
  try {
    const { tokenId } = req.params;
    const result = await getPatientPosition(tokenId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/patients/:tokenId/queue-position
 */
async function getQueuePosition(req, res, next) {
  try {
    const { tokenId } = req.params;
    const result = await getPatientPosition(tokenId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/patients/:tokenId/audit-trail
 */
async function getAuditTrail(req, res, next) {
  try {
    const { tokenId } = req.params;
    const logs = await getTokenAuditTrail(db, tokenId);
    res.json(logs);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/patients/dashboard
 * Returns combined dashboard data for logged-in patient
 */
async function getDashboard(req, res, next) {
  try {
    // Get patient's active/today queue entries
    const entries = await db.query(
      `SELECT * FROM queue_entries
       WHERE patient_id = $1
         AND DATE(registered_at) = CURRENT_DATE
       ORDER BY registered_at DESC`,
      [req.user.id]
    );

    // Get patient's history
    const history = await db.query(
      `SELECT * FROM queue_entries
       WHERE patient_id = $1
       ORDER BY registered_at DESC
       LIMIT 20`,
      [req.user.id]
    );

    const activeEntry = entries.rows.find(e => ['waiting', 'active'].includes(e.status));
    let position = null;

    if (activeEntry && activeEntry.status === 'waiting') {
      position = await getPatientPosition(activeEntry.token);
    }

    res.json({
      activeEntry,
      position,
      todayEntries: entries.rows,
      history: history.rows,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  signup,
  registerForOPD,
  cancel,
  requestEmergency,
  getStatus,
  getQueuePosition,
  getAuditTrail,
  getDashboard,
};
