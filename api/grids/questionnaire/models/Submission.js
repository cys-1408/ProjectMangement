const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
    answer: {
      type: String,
      default: '',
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
    hours: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    questionnaireId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Questionnaire',
      required: [true, 'Questionnaire ID is required'],
      index: true,
    },
    userId: {
      type: String,
      default: 'anonymous',
    },
    answers: {
      type: [answerSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED'],
      default: 'COMPLETED',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
