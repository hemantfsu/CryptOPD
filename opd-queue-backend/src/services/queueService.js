// ============================================================
// src/services/queueService.js — Queue Engine
// ============================================================
// FIFO queue with emergency priority support.
//
// KEY INVARIANTS:
// 1. Only ONE 'active' patient per department (enforced by DB unique index)
// 2. Calling next patient follows: priority DESC, registered_at ASC (FIFO with emergency priority)
// 3. Every state change is atomic with its audit log entry (same transaction)
// 4. State transitions are validated before execution
// ============================================================

const db = require('../config/database');
const { generateToken } = require('./tokenService');
const { appendToChain } = require('./auditService');
const { QUEUE_STATUS, AUDIT_ACTIONS, VALID_TRANSITIONS } = require('../utils/constants');
const { AppError } = require('../middleware/errorHandler');

/**
 * Register a patient for OPD — generates token, creates queue entry, logs to audit chain.
 */
async function registerPatient(patientId, patientName, department, symptoms, priority = 0) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Check if queue is paused
    const pauseState = await client.query(
      'SELECT is_paused FROM queue_pause_state WHERE department = $1',
      [department]
    );
    if (pauseState.rows.length > 0 && pauseState.rows[0].is_paused) {
      throw new AppError(`Queue for ${department} is currently paused. Registration not allowed.`, 400);
    }

    // Check if patient already has an active/waiting entry today
    const existing = await client.query(
      `SELECT id, token FROM queue_entries
       WHERE patient_id = $1
         AND status IN ('waiting', 'active')
         AND DATE(registered_at) = CURRENT_DATE`,
      [patientId]
    );
    if (existing.rows.length > 0) {
      throw new AppError(
        `You already have an active registration: ${existing.rows[0].token}. Cancel it before registering again.`,
        409
      );
    }

    // Generate concurrency-safe token
    const token = await generateToken(client, department);

    // Insert queue entry
    const entry = await client.query(
      `INSERT INTO queue_entries (token, patient_id, patient_name, department, symptoms, priority)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [token, patientId, patientName, department, symptoms, priority]
    );

    // Compute queue position
    const position = await client.query(
      `SELECT COUNT(*) as pos FROM queue_entries
       WHERE department = $1 AND status = 'waiting'
         AND registered_at <= $2`,
      [department, entry.rows[0].registered_at]
    );

    // Audit log
    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_REGISTERED,
      token,
      userId: patientId,
      userRole: 'patient',
      details: { department, symptoms, priority },
    });

    await client.query('COMMIT');

    return {
      ...entry.rows[0],
      position: parseInt(position.rows[0].pos),
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Cancel a patient's registration.
 */
async function cancelRegistration(tokenId, patientId) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    const entry = await client.query(
      `SELECT * FROM queue_entries WHERE token = $1 AND patient_id = $2 AND status = 'waiting'`,
      [tokenId, patientId]
    );

    if (entry.rows.length === 0) {
      throw new AppError('No waiting registration found with this token.', 404);
    }

    await client.query(
      `UPDATE queue_entries SET status = 'cancelled', completed_at = NOW() WHERE id = $1`,
      [entry.rows[0].id]
    );

    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_CANCELLED,
      token: tokenId,
      userId: patientId,
      userRole: 'patient',
      details: { reason: 'Patient cancelled registration' },
    });

    await client.query('COMMIT');
    return { message: 'Registration cancelled successfully.' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Get queue status for a department.
 */
async function getQueueStatus(department) {
  // Current active patient
  const activeResult = await db.query(
    `SELECT qe.*, d.name as doctor_name FROM queue_entries qe
     LEFT JOIN doctors d ON qe.doctor_id = d.id
     WHERE qe.department = $1 AND qe.status = 'active'`,
    [department]
  );

  // Next waiting patient (FIFO with priority)
  const nextResult = await db.query(
    `SELECT * FROM queue_entries
     WHERE department = $1 AND status = 'waiting'
     ORDER BY priority DESC, registered_at ASC
     LIMIT 1`,
    [department]
  );

  // Waiting count
  const waitingCount = await db.query(
    `SELECT COUNT(*) as count FROM queue_entries
     WHERE department = $1 AND status = 'waiting'`,
    [department]
  );

  // Completed today
  const completedCount = await db.query(
    `SELECT COUNT(*) as count FROM queue_entries
     WHERE department = $1 AND status = 'completed'
       AND DATE(completed_at) = CURRENT_DATE`,
    [department]
  );

  // Pause state
  const pauseState = await db.query(
    'SELECT is_paused FROM queue_pause_state WHERE department = $1',
    [department]
  );

  const current = activeResult.rows[0] || null;
  const next = nextResult.rows[0] || null;

  return {
    department,
    currentToken: current?.token || null,
    currentPatient: current?.patient_name || null,
    doctorName: current?.doctor_name || null,
    nextToken: next?.token || null,
    nextPatient: next?.patient_name || null,
    waiting: parseInt(waitingCount.rows[0].count),
    completed: parseInt(completedCount.rows[0].count),
    isPaused: pauseState.rows[0]?.is_paused || false,
  };
}

/**
 * Get waiting list for a department.
 */
async function getWaitingList(department) {
  const result = await db.query(
    `SELECT * FROM queue_entries
     WHERE department = $1 AND status = 'waiting'
     ORDER BY priority DESC, registered_at ASC`,
    [department]
  );
  return result.rows;
}

/**
 * Call next patient — transitions the next waiting patient to 'active'.
 * Only works if no other patient is currently active in this department.
 */
async function callNextPatient(department, doctorId) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Check if anyone is already active
    const activeCheck = await client.query(
      `SELECT token FROM queue_entries
       WHERE department = $1 AND status = 'active'`,
      [department]
    );
    if (activeCheck.rows.length > 0) {
      throw new AppError(
        `Cannot call next: ${activeCheck.rows[0].token} is still active. Complete or skip first.`,
        400
      );
    }

    // Find the next patient (FIFO with emergency priority)
    const next = await client.query(
      `SELECT * FROM queue_entries
       WHERE department = $1 AND status = 'waiting'
       ORDER BY priority DESC, registered_at ASC
       LIMIT 1
       FOR UPDATE SKIP LOCKED`,
      [department]
    );

    if (next.rows.length === 0) {
      throw new AppError('No patients waiting in queue.', 404);
    }

    const patient = next.rows[0];

    // Transition: waiting → active
    await client.query(
      `UPDATE queue_entries
       SET status = 'active', called_at = NOW(), doctor_id = $1
       WHERE id = $2`,
      [doctorId, patient.id]
    );

    // Update doctor status
    await client.query(
      `UPDATE doctors SET status = 'busy' WHERE id = $1`,
      [doctorId]
    );

    // Audit log
    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_CALLED_NEXT,
      token: patient.token,
      userId: doctorId,
      userRole: 'doctor',
      details: {
        patient_name: patient.patient_name,
        department,
        priority: patient.priority,
      },
    });

    await client.query('COMMIT');

    return { ...patient, status: 'active', doctor_id: doctorId };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Complete a patient's consultation.
 */
async function completePatient(tokenId, doctorId) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    const entry = await client.query(
      `SELECT * FROM queue_entries WHERE token = $1 AND status = 'active' FOR UPDATE`,
      [tokenId]
    );

    if (entry.rows.length === 0) {
      throw new AppError('No active patient found with this token.', 404);
    }

    const patient = entry.rows[0];

    // Transition: active → completed
    await client.query(
      `UPDATE queue_entries SET status = 'completed', completed_at = NOW() WHERE id = $1`,
      [patient.id]
    );

    // Update doctor stats
    const consultationMinutes = patient.called_at
      ? Math.round((Date.now() - new Date(patient.called_at).getTime()) / 60000)
      : 0;

    await client.query(
      `UPDATE doctors
       SET status = 'available',
           total_served = total_served + 1,
           avg_consultation_time = ROUND((avg_consultation_time + $1) / 2)
       WHERE id = $2`,
      [consultationMinutes, doctorId]
    );

    // Audit log
    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_COMPLETED,
      token: tokenId,
      userId: doctorId,
      userRole: 'doctor',
      details: {
        patient_name: patient.patient_name,
        consultation_minutes: consultationMinutes,
      },
    });

    await client.query('COMMIT');
    return { message: 'Patient consultation completed.', consultationMinutes };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Skip a patient (doctor action).
 */
async function skipPatient(tokenId, doctorId, reason = '') {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    const entry = await client.query(
      `SELECT * FROM queue_entries WHERE token = $1 AND status = 'active' FOR UPDATE`,
      [tokenId]
    );

    if (entry.rows.length === 0) {
      throw new AppError('No active patient found with this token.', 404);
    }

    // Transition: active → skipped
    await client.query(
      `UPDATE queue_entries SET status = 'skipped', completed_at = NOW() WHERE id = $1`,
      [entry.rows[0].id]
    );

    // Doctor back to available
    await client.query(`UPDATE doctors SET status = 'available' WHERE id = $1`, [doctorId]);

    // Audit log
    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_SKIPPED,
      token: tokenId,
      userId: doctorId,
      userRole: 'doctor',
      details: { reason, patient_name: entry.rows[0].patient_name },
    });

    await client.query('COMMIT');
    return { message: 'Patient skipped.' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Mark patient as no-show.
 */
async function markNoShow(tokenId, doctorId, reason = '') {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    const entry = await client.query(
      `SELECT * FROM queue_entries WHERE token = $1 AND status = 'active' FOR UPDATE`,
      [tokenId]
    );

    if (entry.rows.length === 0) {
      throw new AppError('No active patient found with this token.', 404);
    }

    await client.query(
      `UPDATE queue_entries SET status = 'no_show', completed_at = NOW() WHERE id = $1`,
      [entry.rows[0].id]
    );

    await client.query(`UPDATE doctors SET status = 'available' WHERE id = $1`, [doctorId]);

    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_NO_SHOW,
      token: tokenId,
      userId: doctorId,
      userRole: 'doctor',
      details: { reason, patient_name: entry.rows[0].patient_name },
    });

    await client.query('COMMIT');
    return { message: 'Patient marked as no-show.' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Emergency override — moves a patient to front of queue.
 */
async function emergencyOverride(tokenId, doctorId, reason) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    const entry = await client.query(
      `SELECT * FROM queue_entries WHERE token = $1 AND status = 'waiting' FOR UPDATE`,
      [tokenId]
    );

    if (entry.rows.length === 0) {
      throw new AppError('No waiting patient found with this token for emergency override.', 404);
    }

    // Set priority to 1 (emergency) — this patient will be served next
    await client.query(
      `UPDATE queue_entries SET priority = 1 WHERE id = $1`,
      [entry.rows[0].id]
    );

    await appendToChain(client, {
      action: AUDIT_ACTIONS.PATIENT_OVERRIDE,
      token: tokenId,
      userId: doctorId,
      userRole: 'doctor',
      details: { reason, patient_name: entry.rows[0].patient_name, type: 'emergency' },
    });

    await client.query('COMMIT');
    return { message: 'Emergency priority set. Patient will be served next.' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Pause a department queue.
 */
async function pauseQueue(department, userId, userRole) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    await client.query(
      `UPDATE queue_pause_state SET is_paused = TRUE, paused_at = NOW(), paused_by = $1
       WHERE department = $2`,
      [userId, department]
    );

    await appendToChain(client, {
      action: AUDIT_ACTIONS.QUEUE_PAUSED,
      token: null,
      userId,
      userRole,
      details: { department },
    });

    await client.query('COMMIT');
    return { message: `${department} queue paused.` };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Resume a department queue.
 */
async function resumeQueue(department, userId, userRole) {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    await client.query(
      `UPDATE queue_pause_state SET is_paused = FALSE, paused_at = NULL, paused_by = NULL
       WHERE department = $1`,
      [department]
    );

    await appendToChain(client, {
      action: AUDIT_ACTIONS.QUEUE_RESUMED,
      token: null,
      userId,
      userRole,
      details: { department },
    });

    await client.query('COMMIT');
    return { message: `${department} queue resumed.` };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Get patient's queue position and estimated wait time.
 */
async function getPatientPosition(tokenId) {
  const entry = await db.query(
    `SELECT * FROM queue_entries WHERE token = $1 ORDER BY registered_at DESC LIMIT 1`,
    [tokenId]
  );

  if (entry.rows.length === 0) {
    throw new AppError('Token not found.', 404);
  }

  const patient = entry.rows[0];

  if (patient.status !== 'waiting') {
    return {
      token: patient.token,
      status: patient.status,
      position: 0,
      estimatedWaitMinutes: 0,
    };
  }

  // Position = count of waiting patients registered before this one + those with higher priority
  const posResult = await db.query(
    `SELECT COUNT(*) as pos FROM queue_entries
     WHERE department = $1
       AND status = 'waiting'
       AND (priority > $2 OR (priority = $2 AND registered_at < $3))`,
    [patient.department, patient.priority, patient.registered_at]
  );

  const position = parseInt(posResult.rows[0].pos) + 1;

  // Estimate: use avg consultation time from department's doctors
  const avgTimeResult = await db.query(
    `SELECT AVG(avg_consultation_time) as avg_time FROM doctors WHERE department = $1`,
    [patient.department]
  );

  const avgMinutes = parseInt(avgTimeResult.rows[0].avg_time) || 12;
  const estimatedWaitMinutes = (position - 1) * avgMinutes;

  return {
    token: patient.token,
    status: patient.status,
    position,
    estimatedWaitMinutes,
    department: patient.department,
    patientName: patient.patient_name,
  };
}

module.exports = {
  registerPatient,
  cancelRegistration,
  getQueueStatus,
  getWaitingList,
  callNextPatient,
  completePatient,
  skipPatient,
  markNoShow,
  emergencyOverride,
  pauseQueue,
  resumeQueue,
  getPatientPosition,
};
