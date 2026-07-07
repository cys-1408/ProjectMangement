const Questionnaire = require('../models/Questionnaire');
const Question = require('../models/Question');
const Option = require('../models/Option');
const Rule = require('../models/Rule');
const Submission = require('../models/Submission');

class QuestionnaireService {
  static async createQuestionnaire(title, description, createdBy = 'ADMIN') {
    const questionnaire = await Questionnaire.create({
      title,
      description: description || '',
      createdBy,
    });
    return questionnaire._id.toString();
  }

  static async getAll() {
    return Questionnaire.find().sort({ createdAt: -1 }).lean();
  }

  static async getPublished() {
    return Questionnaire.find({ status: 'PUBLISHED' }).sort({ createdAt: -1 }).lean();
  }

  static async getById(questionnaireId) {
    return Questionnaire.findById(questionnaireId).lean();
  }

  static async updateQuestionnaire(questionnaireId, dataToUpdate) {
    const result = await Questionnaire.findByIdAndUpdate(
      questionnaireId,
      { $set: dataToUpdate },
      { new: true, runValidators: true }
    );
    return result !== null;
  }

  static async deleteQuestionnaire(questionnaireId) {
    // Find questions linked to this questionnaire
    const questions = await Question.find({ questionnaireId }).lean();
    const questionIds = questions.map(q => q._id);

    // Cascade delete: options, rules, questions, submissions
    if (questionIds.length > 0) {
      await Option.deleteMany({ questionId: { $in: questionIds } });
      await Rule.deleteMany({ questionId: { $in: questionIds } });
      await Question.deleteMany({ questionnaireId });
    }

    await Submission.deleteMany({ questionnaireId });
    await Questionnaire.findByIdAndDelete(questionnaireId);
    return true;
  }

  static async publishQuestionnaire(questionnaireId) {
    return QuestionnaireService.updateQuestionnaire(questionnaireId, { status: 'PUBLISHED' });
  }

  static async cloneQuestionnaire(sourceQuestionnaireId, newTitle, newDescription = '') {
    const sourceQ = await Questionnaire.findById(sourceQuestionnaireId);
    if (!sourceQ) {
      throw new Error('Source questionnaire not found');
    }

    // Create new questionnaire
    const newQuestionnaire = await Questionnaire.create({
      title: newTitle,
      description: newDescription || sourceQ.description || '',
      status: sourceQ.status || 'DRAFT',
      createdBy: sourceQ.createdBy || 'ADMIN',
    });
    const newQuestionnaireId = newQuestionnaire._id;

    const questionIdMap = {};
    const optionIdMap = {};

    // 1. Clone questions
    const oldQuestions = await Question.find({ questionnaireId: sourceQuestionnaireId }).lean();
    for (const oldQ of oldQuestions) {
      const newQ = await Question.create({
        questionnaireId: newQuestionnaireId,
        questionText: oldQ.questionText,
        questionType: oldQ.questionType,
        isStarQuestion: oldQ.isStarQuestion || false,
        platform: oldQ.platform || '',
        module: oldQ.module || '',
        subModule: oldQ.subModule || '',
        isActive: oldQ.isActive !== undefined ? oldQ.isActive : true,
      });
      questionIdMap[oldQ._id.toString()] = newQ._id.toString();
    }

    // 2. Clone options
    const oldQuestionIds = oldQuestions.map(q => q._id);
    const oldOptions = await Option.find({ questionId: { $in: oldQuestionIds } }).lean();
    for (const oldO of oldOptions) {
      const newO = await Option.create({
        questionId: questionIdMap[oldO.questionId.toString()],
        optionText: oldO.optionText,
        displayOrder: oldO.displayOrder || 1,
      });
      optionIdMap[oldO._id.toString()] = newO._id.toString();
    }

    // 3. Clone rules
    const oldRules = await Rule.find({ questionId: { $in: oldQuestionIds } }).lean();
    if (oldRules.length > 0) {
      const newRules = oldRules.map(oldR => ({
        questionId: questionIdMap[oldR.questionId.toString()],
        optionId: optionIdMap[oldR.optionId.toString()] || oldR.optionId,
        nextQuestionId: questionIdMap[oldR.nextQuestionId.toString()] || oldR.nextQuestionId,
        isActive: oldR.isActive !== undefined ? oldR.isActive : true,
      }));
      await Rule.insertMany(newRules);
    }

    // 4. Clone submissions
    const oldSubmissions = await Submission.find({ questionnaireId: sourceQuestionnaireId }).lean();
    if (oldSubmissions.length > 0) {
      const newSubmissions = oldSubmissions.map(oldS => ({
        questionnaireId: newQuestionnaireId,
        userId: oldS.userId || 'anonymous',
        answers: (oldS.answers || []).map(oldAns => ({
          questionId: questionIdMap[oldAns.questionId?.toString()] || oldAns.questionId,
          answer: optionIdMap[oldAns.answer?.toString()] || oldAns.answer,
          platform: oldAns.platform || '',
          module: oldAns.module || '',
          subModule: oldAns.subModule || '',
          hours: oldAns.hours || 0,
        })),
        status: oldS.status || 'COMPLETED',
        submittedAt: new Date(),
      }));
      await Submission.insertMany(newSubmissions);
    }

    return newQuestionnaireId;
  }
}

module.exports = QuestionnaireService;
