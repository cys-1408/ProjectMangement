const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// GET /api/admin/users
router.get('/users', adminController.getUsers);

// GET /api/admin/users/:id
router.get('/users/:id', adminController.getUser);

// PUT /api/admin/users/:id
router.put('/users/:id', adminController.updateUser);

// DELETE /api/admin/users/permanent/:id - hard delete (must be before /:id to avoid route clash)
router.delete('/users/permanent/:id', adminController.deleteUserPermanently);

// DELETE /api/admin/users/:id
router.delete('/users/:id', adminController.deleteUser);

// POST /api/admin/users/reset-password/:id
router.post('/users/reset-password/:id', adminController.resetPassword);

// GET /api/admin/stats
router.get('/stats', adminController.getStats);

module.exports = router;
