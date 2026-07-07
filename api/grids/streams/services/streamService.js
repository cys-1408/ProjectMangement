const Stream = require('../models/Stream');

const DEFAULT_STREAMS = [
  'Testing',
  'Project Management',
  'UI/UX',
  'Contingency',
  'Data Warehousing'
];

const seedDefaults = async (projectName = '', version = '') => {
  const pName = projectName || '';
  const ver = version || '';

  // Check which default streams already exist for this project/version
  const existing = await Stream.find({
    projectName: pName,
    version: ver,
    isDefault: true,
  }).lean();
  const existingNames = existing.map(s => s.streamName);

  // Create missing defaults
  const missing = DEFAULT_STREAMS.filter(name => !existingNames.includes(name));
  for (const name of missing) {
    await Stream.create({
      projectName: pName,
      version: ver,
      streamName: name,
      percentage: 0,
      isDefault: true,
    });
  }

  // Return all streams for this project/version
  return Stream.find({ projectName: pName, version: ver }).sort({ createdAt: 1 }).lean();
};

const getAllStreams = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = Stream.find(filter).sort({ createdAt: 1 });

  if (searchQuery) {
    query = query.where('streamName', { $regex: searchQuery, $options: 'i' });
  }

  return query.lean();
};

const createStream = async (data) => {
  const stream = await Stream.create({
    projectName: data.projectName || '',
    version: data.version || '',
    streamName: data.streamName || '',
    percentage: parseFloat(data.percentage) || 0,
    isDefault: false,
  });
  return stream.toObject();
};

const updateStream = async (id, data) => {
  const existing = await Stream.findById(id).lean();
  if (!existing) return null;

  const update = {};

  // For default streams, only allow percentage update
  if (existing.isDefault) {
    if (data.percentage !== undefined) update.percentage = parseFloat(data.percentage) || 0;
  } else {
    if (data.streamName !== undefined) update.streamName = data.streamName;
    if (data.percentage !== undefined) update.percentage = parseFloat(data.percentage) || 0;
  }

  const stream = await Stream.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
  return stream;
};

const deleteStream = async (id) => {
  const existing = await Stream.findById(id).lean();
  if (!existing) return null;

  // Prevent deletion of default streams
  if (existing.isDefault) {
    return { error: 'Cannot delete default stream rows' };
  }

  await Stream.findByIdAndDelete(id);
  return existing;
};

module.exports = {
  seedDefaults,
  getAllStreams,
  createStream,
  updateStream,
  deleteStream,
};
