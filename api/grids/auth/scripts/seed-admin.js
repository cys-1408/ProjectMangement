/**
 * Seed script to create the initial admin user.
 * Run: node scripts/seed-admin.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/pms_auth_db';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('Admin user already exists. Skipping seed.');
      await mongoose.disconnect();
      return;
    }

    const admin = new User({
      username: 'admin',
      password: 'admin123',
      displayName: 'System Administrator',
      role: 'admin',
      isActive: true,
    });

    await admin.save();
    console.log('[SUCCESS] Admin user created successfully!');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   [WARNING] Change the password after first login!');

    await mongoose.disconnect();
    console.log('Done.');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
}

seed();
