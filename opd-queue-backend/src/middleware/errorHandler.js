// ============================================================
// src/middleware/errorHandler.js — Centralized error handling
// ============================================================

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);

  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Known operational errors
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  // PostgreSQL constraint violation
  if (err.code === '23505') {
    return res.status(409).json({
      error: 'Duplicate entry. This record already exists.',
    });
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({
      error: 'Referenced record does not exist.',
    });
  }

  // Catch-all for unknown errors
  res.status(500).json({
    error: 'Internal server error',
  });
}

module.exports = { AppError, errorHandler };
