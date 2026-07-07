const mongoose = require('mongoose');

const assumptionSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: '' },
    version: { type: String, default: '' },
    text: {
      type: String,
      required: [true, 'Assumption text is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assumption', assumptionSchema);
