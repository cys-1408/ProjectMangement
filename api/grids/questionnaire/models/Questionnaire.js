const mongoose = require('mongoose');

const questionnaireSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED'],
      default: 'DRAFT',
    },
    createdBy: {
      type: String,
      default: 'ADMIN',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Questionnaire', questionnaireSchema);
