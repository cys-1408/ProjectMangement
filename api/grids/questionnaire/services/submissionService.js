const Submission = require('../models/Submission');

class SubmissionService {
  static async createSubmission(questionnaireId, userId, answers) {
    const submission = await Submission.create({
      questionnaireId,
      userId: userId || 'anonymous',
      answers: answers || [],
      status: 'COMPLETED',
      submittedAt: new Date(),
    });
    return submission._id.toString();
  }

  static async getAll() {
    return Submission.find().sort({ submittedAt: -1 }).lean();
  }

  static async getByUserId(userId) {
    return Submission.find({ userId }).sort({ submittedAt: -1 }).lean();
  }
}

module.exports = SubmissionService;
