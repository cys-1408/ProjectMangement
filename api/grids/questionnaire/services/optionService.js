const Option = require('../models/Option');

class OptionService {
  static async createOption(questionId, optionText, displayOrder) {
    const option = await Option.create({
      questionId,
      optionText,
      displayOrder: displayOrder || 1,
    });
    return option._id.toString();
  }

  static async getByQuestionId(questionId) {
    return Option.find({ questionId }).sort({ displayOrder: 1 }).lean();
  }

  static async updateOption(optionId, dataToUpdate) {
    const result = await Option.findByIdAndUpdate(
      optionId,
      { $set: dataToUpdate },
      { new: true, runValidators: true }
    );
    return result !== null;
  }

  static async deleteOption(optionId) {
    await Option.findByIdAndDelete(optionId);
    return true;
  }
}

module.exports = OptionService;
