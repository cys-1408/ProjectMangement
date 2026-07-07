require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5011;

const start = async () => {
  await connectDB();
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`Project Schedule Grid API running on http://127.0.0.1:${PORT}`);
    console.log(`Health check: http://127.0.0.1:${PORT}/api/health`);
  });
};

start();
