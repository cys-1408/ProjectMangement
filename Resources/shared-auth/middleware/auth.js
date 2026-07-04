const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pms-jwt-secret-key-change-in-production';
const AUTH_ENABLED = process.env.AUTH_ENABLED !== 'false'; // Enable/disable auth per backend

/**
 * Verify JWT token from query parameter (for grids opened in new tabs)
 * Falls back to Authorization header
 */
const authenticateGridRequest = async (req, res, next) => {
  // If auth is disabled, allow all requests
  if (!AUTH_ENABLED) {
    return next();
  }

  try {
    // Check query param first (for grid apps opened via URL with token)
    let token = req.query.token;
    
    // Fall back to Authorization header
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }
    
    // Fall back to x-auth-token header
    if (!token) {
      token = req.headers['x-auth-token'];
    }

    if (!token) {
      return res.status(401).json({ 
        message: 'Access denied. No token provided.',
        code: 'NO_TOKEN'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token expired. Please sign in again.',
        code: 'TOKEN_EXPIRED'
      });
    }
    return res.status(401).json({ 
      message: 'Invalid token.',
      code: 'INVALID_TOKEN'
    });
  }
};

/**
 * Optional auth - attach user if token present, but don't block
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token = req.query.token || req.headers['x-auth-token'];
    
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    }
  } catch {
    // Ignore auth errors for optional auth
  }
  next();
};

module.exports = {
  authenticateGridRequest,
  optionalAuth,
  JWT_SECRET,
};
