const User = require('../models/User');

/**
 * GET /api/admin/users
 * Get all users (admin only)
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching users.' });
  }
};

/**
 * GET /api/admin/users/:id
 * Get a single user
 */
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

/**
 * PUT /api/admin/users/:id
 * Update user (assign project, change role, toggle active, etc.)
 */
const updateUser = async (req, res) => {
  try {
    const { displayName, role, assignedProjectId, assignedProjectName, isActive } = req.body;

    const updateFields = {};
    if (displayName !== undefined) updateFields.displayName = displayName;
    if (role !== undefined) updateFields.role = role;
    if (assignedProjectId !== undefined) updateFields.assignedProjectId = assignedProjectId;
    if (assignedProjectName !== undefined) updateFields.assignedProjectName = assignedProjectName;
    if (isActive !== undefined) updateFields.isActive = isActive;

    // Prevent deactivating the last admin
    if (isActive === false) {
      const targetUser = await User.findById(req.params.id);
      if (targetUser && targetUser.role === 'admin') {
        const activeAdminCount = await User.countDocuments({ role: 'admin', isActive: true, _id: { $ne: req.params.id } });
        if (activeAdminCount === 0) {
          return res.status(400).json({ message: 'Cannot deactivate the last active admin account.' });
        }
      }
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'User updated successfully.', user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating user.' });
  }
};

/**
 * DELETE /api/admin/users/:id
 * Delete a user (or deactivate them)
 */
const deleteUser = async (req, res) => {
  try {
    // Prevent deactivating the last admin
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found.' });
    }
    
    if (targetUser.role === 'admin') {
      const activeAdminCount = await User.countDocuments({ role: 'admin', isActive: true, _id: { $ne: req.params.id } });
      if (activeAdminCount === 0) {
        return res.status(400).json({ message: 'Cannot deactivate the last active admin account.' });
      }
    }

    targetUser.isActive = false;
    await targetUser.save();

    res.json({ message: 'User deactivated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting user.' });
  }
};

/**
 * POST /api/admin/users/reset-password/:id
 * Reset a user's password
 */
const resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password reset successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error resetting password.' });
  }
};

/**
 * DELETE /api/admin/users/permanent/:id
 * Permanently delete a user from the database (hard delete)
 */
const deleteUserPermanently = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Prevent deleting your own account
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'You cannot permanently delete your own account.' });
    }

    // Prevent deleting the last admin
    if (targetUser.role === 'admin') {
      const remainingAdminCount = await User.countDocuments({ role: 'admin', _id: { $ne: req.params.id } });
      if (remainingAdminCount === 0) {
        return res.status(400).json({ message: 'Cannot delete the last admin account.' });
      }
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: `User "${targetUser.displayName}" permanently deleted.` });
  } catch (error) {
    console.error('Permanent delete error:', error.message);
    res.status(500).json({ message: 'Server error deleting user.' });
  }
};

/**
 * GET /api/admin/stats
 * Get dashboard statistics
 */
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const admins = await User.countDocuments({ role: 'admin' });
    const projectManagers = await User.countDocuments({ role: 'project_manager' });
    const assignedPMs = await User.countDocuments({
      role: 'project_manager',
      assignedProjectId: { $ne: null },
    });

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        admins,
        projectManagers,
        assignedPMs,
        unassignedPMs: projectManagers - assignedPMs,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats.' });
  }
};

module.exports = { getUsers, getUser, updateUser, deleteUser, deleteUserPermanently, resetPassword, getStats };
