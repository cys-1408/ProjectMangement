const Submission = require('../models/Submission');

class StatusService {
  /**
   * Get submission status for a specific questionnaire.
   * @param {string} questionnaireId
   * @returns {{ questionnaireId: string, submissionCount: number, isAnswered: boolean }}
   */
  static async getQuestionnaireStatus(questionnaireId) {
    const submissionCount = await Submission.countDocuments({ questionnaireId });
    return {
      questionnaireId,
      submissionCount,
      isAnswered: submissionCount > 0,
    };
  }

  /**
   * Get submission status for all questionnaires that have submissions.
   * @returns {Object.<string, { questionnaireId: string, submissionCount: number, isAnswered: boolean }>}
   */
  static async getAllQuestionnairesStatus() {
    const submissions = await Submission.find().lean();
    const statusMap = {};

    for (const submission of submissions) {
      const qId = submission.questionnaireId.toString();
      if (!statusMap[qId]) {
        statusMap[qId] = {
          questionnaireId: qId,
          submissionCount: 0,
          isAnswered: false,
        };
      }
      statusMap[qId].submissionCount += 1;
      statusMap[qId].isAnswered = true;
    }

    return statusMap;
  }
}

module.exports = StatusService;
