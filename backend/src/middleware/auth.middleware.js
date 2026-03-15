const AuthUtils = require('../utils/auth.utils');
const logger = require('../utils/logger');

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token is required' });
    }

    const decoded = AuthUtils.verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error('Authentication error:', error.message);
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Role-Based Access Control
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      logger.warn(`Unauthorized access attempt by user ${req.user.id} with role ${req.user.role}`);
      return res.status(403).json({ error: 'You do not have permission to access this resource' });
    }

    next();
  };
};

// Admin Only
const adminOnly = authorize('admin');

// User Role Required
const userRole = authorize('user');

// Recycling Center Role
const centerRole = authorize('recycling_center');

// Sponsor Role
const sponsorRole = authorize('sponsor');

// Check if user is owner of resource
const isOwner = (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }
  if (req.user.id !== req.params.userId && req.user.id !== req.body.userId) {
    return res.status(403).json({ error: 'You can only access your own resources' });
  }
  next();
};

module.exports = {
  authenticateToken,
  authorize,
  adminOnly,
  userRole,
  centerRole,
  sponsorRole,
  isOwner
};
