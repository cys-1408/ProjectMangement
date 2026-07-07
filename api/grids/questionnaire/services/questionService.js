const Question = require('../models/Question');
const Option = require('../models/Option');
const Rule = require('../models/Rule');

class QuestionService {
  static async createQuestion(questionnaireId, questionText, questionType, isStarQuestion, platform, module, subModule) {
    if (isStarQuestion === true || isStarQuestion === 'true') {
      const existingStart = await Question.findOne({
        questionnaireId,
        isStarQuestion: true,
      });
      if (existingStart) {
        throw new Error('Start question already exists');
      }
    }

    const question = await Question.create({
      questionnaireId,
      questionText,
      questionType,
      isStarQuestion: isStarQuestion === true || isStarQuestion === 'true',
      platform: platform || '',
      module: module || '',
      subModule: subModule || '',
    });
    return question._id.toString();
  }

  static async getAll() {
    return Question.find().sort({ createdAt: -1 }).lean();
  }

  static async getById(questionId) {
    return Question.findById(questionId).lean();
  }

  static async getByQuestionnaireId(questionnaireId) {
    return Question.find({ questionnaireId }).sort({ createdAt: -1 }).lean();
  }

  static async updateQuestion(questionId, dataToUpdate) {
    const result = await Question.findByIdAndUpdate(
      questionId,
      { $set: dataToUpdate },
      { new: true, runValidators: true }
    );
    return result !== null;
  }

  static async deleteQuestion(questionId) {
    // Cascade delete: options and rules for this question
    await Option.deleteMany({ questionId });
    await Rule.deleteMany({ questionId });
    await Question.findByIdAndDelete(questionId);
    return true;
  }

  static async getStartQuestion(questionnaireId) {
    return Question.findOne({
      questionnaireId,
      isStarQuestion: true,
    }).lean();
  }
}

module.exports = QuestionService;
