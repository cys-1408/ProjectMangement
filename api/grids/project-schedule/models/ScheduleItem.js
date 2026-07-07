const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: '' },
    version: { type: String, default: '' },
    serialNo: { type: Number, default: 0 },
    task: { type: String, default: '' },
    subTask: { type: String, default: '' },
    plannedStartDate: { type: String, default: '' },
    plannedEndDate: { type: String, default: '' },
    actualStartDate: { type: String, default: '' },
    actualEndDate: { type: String, default: '' },
    percentage: { type: Number, default: 0 },
    milestone: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ScheduleItem', scheduleItemSchema);
