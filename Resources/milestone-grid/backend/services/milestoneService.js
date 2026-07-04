const Milestone = require('../models/Milestone');

const getAll = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = Milestone.find(filter).sort({ createdAt: -1 });

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    query = query.or([
      { milestone: { $regex: q, $options: 'i' } },
      { date: { $regex: q, $options: 'i' } },
    ]);
  }

  const items = await query.lean();
  return items;
};

const create = async (data) => {
  const item = await Milestone.create({
    projectName: data.projectName || '',
    version: data.version || '',
    milestone: data.milestone || '',
    date: data.date || '',
  });
  return item.toObject();
};

const update = async (id, data) => {
  const update = {};
  if (data.milestone !== undefined) update.milestone = data.milestone;
  if (data.date !== undefined) update.date = data.date;

  const item = await Milestone.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
  return item;
};

const remove = async (id) => {
  const item = await Milestone.findByIdAndDelete(id).lean();
  return item;
};

module.exports = { getAll, create, update, remove };
