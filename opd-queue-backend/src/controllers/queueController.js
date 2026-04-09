// ============================================================
// src/controllers/queueController.js
// ============================================================
const {
  getQueueStatus,
  getWaitingList,
  callNextPatient,
  completePatient,
  skipPatient,
  pauseQueue,
  resumeQueue,
} = require('../services/queueService');
const { AppError } = require('../middleware/errorHandler');

/**
 * GET /api/queue/:department/status
 */
async function status(req, res, next) {
  try {
    const { department } = req.params;
    if (!['GEN', 'CAR', 'ORT'].includes(department)) {
      throw new AppError('Invalid department.', 400);
    }
    const result = await getQueueStatus(department);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/queue/:department/waiting
 */
async function waiting(req, res, next) {
  try {
    const { department } = req.params;
    const result = await getWaitingList(department);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/queue/:department/call-next
 */
async function callNext(req, res, next) {
  try {
    const { department } = req.params;

    // Verify doctor belongs to this department
    if (req.user.department !== department) {
      throw new AppError(`You can only manage ${req.user.department} queue.`, 403);
    }

    const result = await callNextPatient(department, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/queue/complete/:tokenId
 */
async function complete(req, res, next) {
  try {
    const { tokenId } = req.params;
    const result = await completePatient(tokenId, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/queue/skip/:tokenId
 */
async function skip(req, res, next) {
  try {
    const { tokenId } = req.params;
    const { reason } = req.body;
    const result = await skipPatient(tokenId, req.user.id, reason || '');
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/queue/:department/pause
 */
async function pause(req, res, next) {
  try {
    const { department } = req.params;
    const result = await pauseQueue(department, req.user.id, req.user.role);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/queue/:department/resume
 */
async function resume(req, res, next) {
  try {
    const { department } = req.params;
    const result = await resumeQueue(department, req.user.id, req.user.role);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { status, waiting, callNext, complete, skip, pause, resume };
