const Assumption = require('../../database/Assumption');

const getAllAssumptions = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = Assumption.find(filter).sort({ createdAt: -1 });

  if (searchQuery) {
    query = query.where('text', { $regex: searchQuery, $options: 'i' });
  }

  const assumptions = await query.lean();
  return assumptions;
};

const getAssumptionById = async (id) => {
  return Assumption.findById(id).lean();
};

const createAssumption = async (data) => {
  const fields = { text: data.text };
  if (data.projectName) fields.projectName = data.projectName;
  if (data.version) fields.version = data.version;

  const assumption = await Assumption.create(fields);
  return assumption.toObject();
};

const updateAssumption = async (id, data) => {
  const assumption = await Assumption.findByIdAndUpdate(
    id,
    { text: data.text },
    { new: true, runValidators: true }
  ).lean();
  return assumption;
};

const deleteAssumption = async (id) => {
  const assumption = await Assumption.findByIdAndDelete(id).lean();
  return assumption;
};

module.exports = {
  getAllAssumptions,
  getAssumptionById,
  createAssumption,
  updateAssumption,
  deleteAssumption,
};
