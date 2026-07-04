const mongoose = require('mongoose');

const outOfScopeSchema = new mongoose.Schema(
  {
    projectName: { type: String, default: '' },
    version: { type: String, default: '' },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('OutOfScope', outOfScopeSchema);
