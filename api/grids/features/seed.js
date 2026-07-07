require('dotenv').config();
const mongoose = require('mongoose');
const Feature = require('./models/Feature');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/features_grid_db';
const dataFilePath = path.join(__dirname, '..', 'data.json');

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Read data from data.json
    let items = [];
    if (fs.existsSync(dataFilePath)) {
      try {
        const raw = fs.readFileSync(dataFilePath, 'utf8');
        items = JSON.parse(raw);
        console.log(`Read ${items.length} items from data.json`);
      } catch (e) {
        console.log('No valid data.json found, starting fresh');
      }
    }

    // Clear existing data and insert
    await Feature.deleteMany({});
    console.log('Cleared existing features');

    if (items.length > 0) {
      // Map to schema-compatible format (dates will be auto-generated)
      const mapped = items.map(item => ({
        projectName: item.projectName || '',
        version: item.version || '',
        platform: item.platform || '',
        module: item.module || '',
        subModule: item.subModule || '',
        question: item.question || '',
        answer: item.answer || '',
        effortsHours: item.effortsHours || '',
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
      }));
      const created = await Feature.insertMany(mapped);
      console.log(`Seeded ${created.length} features`);
    } else {
      console.log('No data to seed');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seed();
