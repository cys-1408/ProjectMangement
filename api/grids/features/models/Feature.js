const mongoose = require('mongoose');

const featureSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: '' },
    version: { type: String, default: '' },
    platform: { type: String, default: '' },
    module: { type: String, default: '' },
    subModule: { type: String, default: '' },
    question: { type: String, default: '' },
    answer: { type: String, default: '' },
    effortsHours: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feature', featureSchema);
