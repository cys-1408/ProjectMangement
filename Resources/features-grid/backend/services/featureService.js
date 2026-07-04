const Feature = require('../models/Feature');

const getAllFeatures = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = Feature.find(filter).sort({ createdAt: -1 });

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    query = query.or([
      { platform: { $regex: q, $options: 'i' } },
      { module: { $regex: q, $options: 'i' } },
      { subModule: { $regex: q, $options: 'i' } },
      { question: { $regex: q, $options: 'i' } },
      { answer: { $regex: q, $options: 'i' } },
      { effortsHours: { $regex: q, $options: 'i' } },
    ]);
  }

  const features = await query.lean();
  return features;
};

const createFeature = async (data) => {
  const feature = await Feature.create({
    projectName: data.projectName || '',
    version: data.version || '',
    platform: data.platform || '',
    module: data.module || '',
    subModule: data.subModule || '',
    question: data.question || '',
    answer: data.answer || '',
    effortsHours: data.effortsHours || '',
  });
  return feature.toObject();
};

const updateFeature = async (id, data) => {
  const update = {};
  if (data.platform !== undefined) update.platform = data.platform;
  if (data.module !== undefined) update.module = data.module;
  if (data.subModule !== undefined) update.subModule = data.subModule;
  if (data.question !== undefined) update.question = data.question;
  if (data.answer !== undefined) update.answer = data.answer;
  if (data.effortsHours !== undefined) update.effortsHours = data.effortsHours;

  const feature = await Feature.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
  return feature;
};

const deleteFeature = async (id) => {
  const feature = await Feature.findByIdAndDelete(id).lean();
  return feature;
};

module.exports = {
  getAllFeatures,
  createFeature,
  updateFeature,
  deleteFeature,
};
