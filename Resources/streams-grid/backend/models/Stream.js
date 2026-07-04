const mongoose = require('mongoose');

const streamSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: '' },
    version: { type: String, default: '' },
    streamName: { type: String, default: '' },
    percentage: { type: Number, default: 0 },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Stream', streamSchema);
