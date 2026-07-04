const scheduleService = require('../services/scheduleService');

const getAll = async (req, res) => {
  try {
    const { projectName, version, search } = req.query;
    const items = await scheduleService.getAll(projectName, version, search);
    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching schedule items:', error.message);
    res.status(500).json({ message: 'Failed to fetch schedule items', error: error.message });
  }
};

const create = async (req, res) => {
  try {
    const { projectName, version, task, subTask, plannedStartDate, plannedEndDate, actualStartDate, actualEndDate, percentage, milestone } = req.body;
    const item = await scheduleService.create({
      projectName,
      version,
      task,
      subTask,
      plannedStartDate,
      plannedEndDate,
      actualStartDate,
      actualEndDate,
      percentage,
      milestone
    });
    if (item.error) {
      return res.status(400).json({ message: item.error });
    }
    res.status(201).json(item);
  } catch (error) {
    console.error('Error creating schedule item:', error.message);
    res.status(500).json({ message: 'Failed to create schedule item', error: error.message });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { task, subTask, plannedStartDate, plannedEndDate, actualStartDate, actualEndDate, percentage, milestone } = req.body;
    const item = await scheduleService.update(id, {
      task,
      subTask,
      plannedStartDate,
      plannedEndDate,
      actualStartDate,
      actualEndDate,
      percentage,
      milestone
    });
    if (!item) {
      return res.status(404).json({ message: 'Schedule item not found' });
    }
    if (item.error) {
      return res.status(400).json({ message: item.error });
    }
    res.status(200).json(item);
  } catch (error) {
    console.error('Error updating schedule item:', error.message);
    res.status(500).json({ message: 'Failed to update schedule item', error: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await scheduleService.remove(id);
    if (!item) {
      return res.status(404).json({ message: 'Schedule item not found' });
    }
    res.status(200).json({ message: 'Schedule item deleted successfully' });
  } catch (error) {
    console.error('Error deleting schedule item:', error.message);
    res.status(500).json({ message: 'Failed to delete schedule item', error: error.message });
  }
};

module.exports = { getAll, create, update, remove };
