require('dotenv').config();
const app = require('./app');
const connectDB = require('../database/connection');

const PORT = process.env.PORT || 5005;

const start = async () => {
  await connectDB();
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`Dependency Grid API running on http://127.0.0.1:${PORT}`);
    console.log(`Health check: http://127.0.0.1:${PORT}/api/health`);
  });
};

start();
