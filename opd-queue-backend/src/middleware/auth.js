// ============================================================
// src/middleware/auth.js — JWT verification + role-based access
// ============================================================
const { verifyToken } = require('../services/authService');
const { AppError } = require('./errorHandler');

/**
 * Middleware: Require a valid JWT token.
 * Attaches decoded user to req.user.
 */
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please provide a valid token.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    req.user = decoded; // { id, role, name, department? }
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token.', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired. Please login again.', 401));
    }
    next(error);
  }
}

/**
 * Middleware factory: Restrict access to specific roles.
 * Usage: authorize('admin', 'doctor')
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(`Access denied. Required role: ${roles.join(' or ')}`, 403));
    }
    next();
  };
}

module.exports = { authenticate, authorize };
