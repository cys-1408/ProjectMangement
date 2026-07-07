require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'auth-backend',
    timestamp: new Date().toISOString(),
  });
});

// JWT secret endpoint for other backends to verify tokens
app.get('/api/auth/public-key', (_req, res) => {
  // Returns a non-sensitive identifier so other services know which secret to use
  res.json({ issuer: 'pms-auth', version: '1.0' });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled Error:', err.message);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// MongoDB connection + server start
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/pms_auth_db';
const PORT = process.env.AUTH_PORT || 5008;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Auth DB: MongoDB connected');
    app.listen(PORT, '127.0.0.1', () => {
      console.log(`Auth API running on http://127.0.0.1:${PORT}`);
      console.log(`Health check: http://127.0.0.1:${PORT}/api/health`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
