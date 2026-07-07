const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dynamic_questionnaire_db';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGO_URI);
    console.log(`Questionnaire DB: MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`Questionnaire DB: MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
