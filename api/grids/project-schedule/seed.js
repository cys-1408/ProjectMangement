require('dotenv').config();
const mongoose = require('mongoose');
const ScheduleItem = require('./models/ScheduleItem');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/project_schedule_grid_db';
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

    await ScheduleItem.deleteMany({});
    console.log('Cleared existing schedule items');

    if (items.length > 0) {
      const mapped = items.map(item => ({
        projectName: item.projectName || '',
        version: item.version || '',
        serialNo: item.serialNo || 0,
        task: item.task || '',
        subTask: item.subTask || '',
        plannedStartDate: item.plannedStartDate || '',
        plannedEndDate: item.plannedEndDate || '',
        actualStartDate: item.actualStartDate || '',
        actualEndDate: item.actualEndDate || '',
        percentage: parseFloat(item.percentage) || 0,
        milestone: item.milestone !== undefined ? item.milestone : false,
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
      }));
      const created = await ScheduleItem.insertMany(mapped);
      console.log(`Seeded ${created.length} schedule items`);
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
