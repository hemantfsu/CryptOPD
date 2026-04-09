// ============================================================
// src/controllers/adminController.js
// ============================================================
const db = require('../config/database');
const { comparePassword, signToken, hashPassword } = require('../services/authService');
const { appendToChain } = require('../services/auditService');
const { pauseQueue, resumeQueue } = require('../services/queueService');
const { AUDIT_ACTIONS } = require('../utils/constants');
const { AppError } = require('../middleware/errorHandler');

/**
 * POST /api/admin/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const result = await db.query(
      'SELECT * FROM admins WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      throw new AppError('Invalid credentials.', 401);
    }

    const admin = result.rows[0];
    const valid = await comparePassword(password, admin.password_hash);

    if (!valid) {
      throw new AppError('Invalid credentials.', 401);
    }

    const token = signToken({
      id: admin.id,
      role: 'admin',
      name: admin.name,
    });

    res.json({
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'admin',
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/stats
 */
async function getStats(req, res, next) {
  try {
    const [patients, doctors, todayQueue, activeQueues] = await Promise.all([
      db.query('SELECT COUNT(*) as count FROM patients'),
      db.query('SELECT COUNT(*) as count FROM doctors'),
      db.query(`SELECT COUNT(*) as count FROM queue_entries WHERE DATE(registered_at) = CURRENT_DATE`),
      db.query(`SELECT COUNT(DISTINCT department) as count FROM queue_entries WHERE status IN ('waiting', 'active')`),
    ]);

    // Per-department stats
    const deptStats = await db.query(`
      SELECT
        department,
        COUNT(*) FILTER (WHERE status = 'waiting') as waiting,
        COUNT(*) FILTER (WHERE status = 'active') as active,
        COUNT(*) FILTER (WHERE status = 'completed') as completed,
        COUNT(*) FILTER (WHERE DATE(registered_at) = CURRENT_DATE) as today_total
      FROM queue_entries
      GROUP BY department
    `);

    res.json({
      totalPatients: parseInt(patients.rows[0].count),
      totalDoctors: parseInt(doctors.rows[0].count),
      todayRegistrations: parseInt(todayQueue.rows[0].count),
      activeQueues: parseInt(activeQueues.rows[0].count),
      departmentStats: deptStats.rows,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/doctors
 */
async function getDoctors(req, res, next) {
  try {
    const result = await db.query(
      'SELECT id, name, email, department, status, total_served, avg_consultation_time, created_at FROM doctors ORDER BY department, name'
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/doctors
 */
async function addDoctor(req, res, next) {
  try {
    const { name, email, password, department } = req.body;

    if (!name || !email || !password || !department) {
      throw new AppError('Name, email, password, and department are required.', 400);
    }

    if (!['GEN', 'CAR', 'ORT'].includes(department)) {
      throw new AppError('Invalid department.', 400);
    }

    const passwordHash = await hashPassword(password);

    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        `INSERT INTO doctors (name, email, password_hash, department)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, department, status, created_at`,
        [name, email, passwordHash, department]
      );

      await appendToChain(client, {
        action: AUDIT_ACTIONS.DOCTOR_ADDED,
        token: null,
        userId: req.user.id,
        userRole: 'admin',
        details: { doctor_name: name, department, email },
      });

      await client.query('COMMIT');
      res.status(201).json(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    if (error.code === '23505') {
      return next(new AppError('A doctor with this email already exists.', 409));
    }
    next(error);
  }
}

/**
 * PUT /api/admin/doctors/:id
 */
async function updateDoctor(req, res, next) {
  try {
    const { id } = req.params;
    const { name, email, department, status } = req.body;

    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        `UPDATE doctors
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             department = COALESCE($3, department),
             status = COALESCE($4, status),
             updated_at = NOW()
         WHERE id = $5
         RETURNING id, name, email, department, status`,
        [name, email, department, status, id]
      );

      if (result.rows.length === 0) {
        throw new AppError('Doctor not found.', 404);
      }

      await appendToChain(client, {
        action: AUDIT_ACTIONS.DOCTOR_UPDATED,
        token: null,
        userId: req.user.id,
        userRole: 'admin',
        details: { doctor_id: id, changes: { name, email, department, status } },
      });

      await client.query('COMMIT');
      res.json(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/doctors/:id
 */
async function deleteDoctor(req, res, next) {
  try {
    const { id } = req.params;

    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      const doctor = await client.query('SELECT name, email FROM doctors WHERE id = $1', [id]);
      if (doctor.rows.length === 0) {
        throw new AppError('Doctor not found.', 404);
      }

      await client.query('DELETE FROM doctors WHERE id = $1', [id]);

      await appendToChain(client, {
        action: AUDIT_ACTIONS.DOCTOR_REMOVED,
        token: null,
        userId: req.user.id,
        userRole: 'admin',
        details: { doctor_name: doctor.rows[0].name, email: doctor.rows[0].email },
      });

      await client.query('COMMIT');
      res.json({ message: 'Doctor removed successfully.' });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/queues/pause-all
 */
async function pauseAllQueues(req, res, next) {
  try {
    await pauseQueue('GEN', req.user.id, 'admin');
    await pauseQueue('CAR', req.user.id, 'admin');
    await pauseQueue('ORT', req.user.id, 'admin');
    res.json({ message: 'All queues paused.' });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/queues/resume-all
 */
async function resumeAllQueues(req, res, next) {
  try {
    await resumeQueue('GEN', req.user.id, 'admin');
    await resumeQueue('CAR', req.user.id, 'admin');
    await resumeQueue('ORT', req.user.id, 'admin');
    res.json({ message: 'All queues resumed.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  getStats,
  getDoctors,
  addDoctor,
  updateDoctor,
  deleteDoctor,
  pauseAllQueues,
  resumeAllQueues,
};
