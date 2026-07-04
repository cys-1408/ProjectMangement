const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { authenticate, authenticateQueryParam } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'pms-jwt-secret-key-change-in-production';

// POST /api/auth/verify - verify a token from Authorization header
router.post('/verify', authenticate, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

// POST /api/auth/verify-token - verify a token from query param or body
router.post('/verify-token', authenticateQueryParam, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

// GET /api/auth/verify - verify token from query param (simple GET for grid backends)
router.get('/verify', authenticateQueryParam, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

module.exports = router;
