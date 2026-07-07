const Rule = require('../models/Rule');
const Question = require('../models/Question');

class RuleService {
  static async createRule(questionId, optionId, nextQuestionId) {
    // Check if rule already exists for this question+option combination
    const existingRule = await Rule.findOne({
      questionId,
      optionId,
      isActive: true,
    });
    if (existingRule) {
      throw new Error('Rule already exists for this option');
    }

    const rule = await Rule.create({
      questionId,
      optionId,
      nextQuestionId,
    });
    return rule._id.toString();
  }

  static async getAll() {
    return Rule.find().sort({ createdAt: -1 }).lean();
  }

  static async getByRuleId(ruleId) {
    return Rule.findById(ruleId).lean();
  }

  static async getRuleByQuestionAndOption(questionId, optionId) {
    return Rule.findOne({
      questionId,
      optionId,
      isActive: true,
    }).lean();
  }

  static async deleteRule(ruleId) {
    await Rule.findByIdAndDelete(ruleId);
    return true;
  }

  static async getNextQuestion(questionId, selectedOptionId) {
    const rule = await Rule.findOne({
      questionId,
      optionId: selectedOptionId,
      isActive: true,
    }).lean();

    if (!rule) return null;

    const question = await Question.findById(rule.nextQuestionId).lean();
    return question || null;
  }
}

module.exports = RuleService;
