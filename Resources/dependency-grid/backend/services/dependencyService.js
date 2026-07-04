const Dependency = require('../../database/Dependency');

const getAllDependencies = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = Dependency.find(filter).sort({ createdAt: -1 });

  if (searchQuery) {
    query = query.where('text', { $regex: searchQuery, $options: 'i' });
  }

  const dependencies = await query.lean();
  return dependencies;
};

const getDependencyById = async (id) => {
  return Dependency.findById(id).lean();
};

const createDependency = async (data) => {
  const fields = { text: data.text };
  if (data.projectName) fields.projectName = data.projectName;
  if (data.version) fields.version = data.version;

  const dependency = await Dependency.create(fields);
  return dependency.toObject();
};

const updateDependency = async (id, data) => {
  const dependency = await Dependency.findByIdAndUpdate(
    id,
    { text: data.text },
    { new: true, runValidators: true }
  ).lean();
  return dependency;
};

const deleteDependency = async (id) => {
  const dependency = await Dependency.findByIdAndDelete(id).lean();
  return dependency;
};

module.exports = {
  getAllDependencies,
  getDependencyById,
  createDependency,
  updateDependency,
  deleteDependency,
};
