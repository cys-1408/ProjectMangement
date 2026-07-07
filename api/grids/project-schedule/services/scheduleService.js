const ScheduleItem = require('../models/ScheduleItem');

const getAll = async (projectName = '', version = '', searchQuery = '') => {
  const filter = {};
  if (projectName) filter.projectName = projectName;
  if (version) filter.version = version;

  let query = ScheduleItem.find(filter).sort({ createdAt: 1 });

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    query = query.or([
      { task: { $regex: q, $options: 'i' } },
      { subTask: { $regex: q, $options: 'i' } },
    ]);
  }

  const items = await query.lean();
  return items;
};

const create = async (data) => {
  // Get items for this project/version to determine next serial number
  const existingFilter = {};
  if (data.projectName) existingFilter.projectName = data.projectName;
  if (data.version) existingFilter.version = data.version;

  const maxItem = await ScheduleItem.findOne(existingFilter).sort({ serialNo: -1 }).select('serialNo').lean();
  const maxSerial = maxItem ? maxItem.serialNo : 0;

  const item = await ScheduleItem.create({
    projectName: data.projectName || '',
    version: data.version || '',
    serialNo: maxSerial + 1,
    task: data.task || '',
    subTask: data.subTask || '',
    plannedStartDate: data.plannedStartDate || '',
    plannedEndDate: data.plannedEndDate || '',
    actualStartDate: data.actualStartDate || '',
    actualEndDate: data.actualEndDate || '',
    percentage: parseFloat(data.percentage) || 0,
    milestone: data.milestone !== undefined ? data.milestone : false,
  });
  return item.toObject();
};

const update = async (id, data) => {
  const existing = await ScheduleItem.findById(id).lean();
  if (!existing) return null;

  // Validation: Planned End Date must be greater than Planned Start Date
  const plannedStart = data.plannedStartDate !== undefined ? data.plannedStartDate : existing.plannedStartDate;
  const plannedEnd = data.plannedEndDate !== undefined ? data.plannedEndDate : existing.plannedEndDate;
  if (plannedStart && plannedEnd && new Date(plannedEnd) <= new Date(plannedStart)) {
    return { error: 'Planned End Date must be greater than Planned Start Date' };
  }

  // Validation: Actual End Date must be greater than Actual Start Date
  const actualStart = data.actualStartDate !== undefined ? data.actualStartDate : existing.actualStartDate;
  const actualEnd = data.actualEndDate !== undefined ? data.actualEndDate : existing.actualEndDate;
  if (actualStart && actualEnd && new Date(actualEnd) <= new Date(actualStart)) {
    return { error: 'Actual End Date must be greater than Actual Start Date' };
  }

  // Validation: Percentage must be max 100
  const percentage = data.percentage !== undefined ? parseFloat(data.percentage) || 0 : existing.percentage;
  if (percentage > 100) {
    return { error: 'Percentage of completion cannot exceed 100' };
  }

  const update = {};
  if (data.task !== undefined) update.task = data.task;
  if (data.subTask !== undefined) update.subTask = data.subTask;
  if (data.plannedStartDate !== undefined) update.plannedStartDate = data.plannedStartDate;
  if (data.plannedEndDate !== undefined) update.plannedEndDate = data.plannedEndDate;
  if (data.actualStartDate !== undefined) update.actualStartDate = data.actualStartDate;
  if (data.actualEndDate !== undefined) update.actualEndDate = data.actualEndDate;
  if (data.percentage !== undefined) update.percentage = parseFloat(data.percentage) || 0;
  if (data.milestone !== undefined) update.milestone = data.milestone;

  const item = await ScheduleItem.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
  return item;
};

const remove = async (id) => {
  const item = await ScheduleItem.findByIdAndDelete(id).lean();
  return item;
};

module.exports = { getAll, create, update, remove };
