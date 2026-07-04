require('dotenv').config();
const mongoose = require('mongoose');
const Stream = require('./models/Stream');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/streams_grid_db';
const dataFilePath = path.join(__dirname, '..', 'data.json');

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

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

    await Stream.deleteMany({});
    console.log('Cleared existing streams');

    if (items.length > 0) {
      const mapped = items.map(item => ({
        projectName: item.projectName || '',
        version: item.version || '',
        streamName: item.streamName || '',
        percentage: parseFloat(item.percentage) || 0,
        isDefault: item.isDefault !== undefined ? item.isDefault : false,
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
      }));
      const created = await Stream.insertMany(mapped);
      console.log(`Seeded ${created.length} streams`);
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
