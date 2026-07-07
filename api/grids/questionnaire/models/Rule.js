const mongoose = require('mongoose');

const ruleSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: [true, 'Question ID is required'],
      index: true,
    },
    optionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Option',
      required: [true, 'Option ID is required'],
    },
    nextQuestionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: [true, 'Next question ID is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Note: Uniqueness is enforced at the application level in RuleService.createRule
// to allow soft-deleted rules to coexist with new ones

module.exports = mongoose.model('Rule', ruleSchema);
