const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// POST /api/auth/login - public
router.post('/login', authController.login);

// POST /api/auth/register - protected (admin creates users)
router.post('/register', authenticate, authController.register);

// GET /api/auth/admin-exists - public (check if any admin exists)
router.get('/admin-exists', authController.checkAdminExists);

// POST /api/auth/register-first-admin - public (only works if no admin exists)
router.post('/register-first-admin', authController.registerFirstAdmin);

// GET /api/auth/me - protected
router.get('/me', authenticate, authController.getMe);

// PUT /api/auth/password - protected (change own password)
router.put('/password', authenticate, authController.changePassword);

module.exports = router;
