const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const user = await User.findOne({ username: username.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact an administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login.' });
  }
};

/**
 * POST /api/auth/register
 * Register a new user (admin only - called from admin panel)
 */
const register = async (req, res) => {
  try {
    const { username, password, displayName, role, assignedProjectId, assignedProjectName } = req.body;

    if (!username || !password || !displayName) {
      return res.status(400).json({ message: 'Username, password, and display name are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ username: username.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists.' });
    }

    const user = new User({
      username: username.toLowerCase().trim(),
      password,
      displayName: displayName.trim(),
      role: role || 'project_manager',
      assignedProjectId: assignedProjectId || null,
      assignedProjectName: assignedProjectName || '',
      createdBy: req.user?._id || null,
    });

    await user.save();

    res.status(201).json({
      message: 'User created successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Register error:', error.message);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Username already exists.' });
    }
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

/**
 * GET /api/auth/admin-exists
 * Check if any admin account exists in the system
 */
const checkAdminExists = async (req, res) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    res.json({ adminExists: adminCount > 0 });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

/**
 * POST /api/auth/register-first-admin
 * Register the first admin (only works if no admin exists yet)
 */
const registerFirstAdmin = async (req, res) => {
  try {
    const { username, password, displayName } = req.body;

    // Only allow if no admin exists
    const existingAdminCount = await User.countDocuments({ role: 'admin' });
    if (existingAdminCount > 0) {
      return res.status(403).json({ message: 'An admin account already exists. Please log in instead.' });
    }

    if (!username || !password || !displayName) {
      return res.status(400).json({ message: 'Username, password, and display name are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ username: username.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists.' });
    }

    const user = new User({
      username: username.toLowerCase().trim(),
      password,
      displayName: displayName.trim(),
      role: 'admin',
      isActive: true,
    });

    await user.save();

    // Auto-login after registration
    const token = generateToken(user);

    res.status(201).json({
      message: 'Admin account created successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Register first admin error:', error.message);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Username already exists.' });
    }
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

/**
 * GET /api/auth/me
 * Get current user profile
 */
const getMe = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

/**
 * PUT /api/auth/password
 * Change password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { login, register, registerFirstAdmin, checkAdminExists, getMe, changePassword };
