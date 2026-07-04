const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pms-jwt-secret-key-change-in-production';
const AUTH_ENABLED = process.env.AUTH_ENABLED !== 'false';

const authenticateGridRequest = async (req, res, next) => {
  if (!AUTH_ENABLED) return next();
  try {
    let token = req.query.token;
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) token = authHeader.split(' ')[1];
    }
    if (!token) token = req.headers['x-auth-token'];
    if (!token) return res.status(401).json({ message: 'Access denied. No token provided.', code: 'NO_TOKEN' });
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: error.name === 'TokenExpiredError' ? 'Token expired.' : 'Invalid token.', code: error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN' });
  }
};

module.exports = { authenticateGridRequest };
