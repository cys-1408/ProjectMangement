const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: '' },
    version: { type: String, default: '' },
    milestone: { type: String, default: '' },
    date: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Milestone', milestoneSchema);
