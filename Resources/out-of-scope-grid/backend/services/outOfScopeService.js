const OutOfScope = require('../models/OutOfScope');

const getAll = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = OutOfScope.find(filter).sort({ createdAt: -1 });

  if (searchQuery) {
    query = query.where('text', { $regex: searchQuery, $options: 'i' });
  }

  const items = await query.lean();
  return items;
};

const create = async (data) => {
  const item = await OutOfScope.create({
    projectName: data.projectName || '',
    version: data.version || '',
    text: data.text,
  });
  return item.toObject();
};

const update = async (id, data) => {
  const item = await OutOfScope.findByIdAndUpdate(
    id,
    { text: data.text },
    { new: true, runValidators: true }
  ).lean();
  return item;
};

const remove = async (id) => {
  const item = await OutOfScope.findByIdAndDelete(id).lean();
  return item;
};

module.exports = { getAll, create, update, remove };
