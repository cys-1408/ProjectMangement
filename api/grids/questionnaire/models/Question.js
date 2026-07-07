const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionnaireId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Questionnaire',
      required: [true, 'Questionnaire ID is required'],
      index: true,
    },
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    questionType: {
      type: String,
      required: [true, 'Question type is required'],
      enum: ['SINGLE_CHOISE', 'COMPLEXITY', 'TEXT', 'MULTI_CHOICE', 'YES_NO'],
    },
    isStarQuestion: {
      type: Boolean,
      default: false,
    },
    platform: {
      type: String,
      default: '',
    },
    module: {
      type: String,
      default: '',
    },
    subModule: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
