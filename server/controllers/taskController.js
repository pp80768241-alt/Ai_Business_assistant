const Task = require('../models/Task');

exports.getTasks = async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, deadline, status, priority } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const task = new Task({ user: req.user._id, title, description, deadline, status, priority });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await Task.countDocuments({ user: req.user._id });
    const pending = await Task.countDocuments({ user: req.user._id, status: 'pending' });
    const completed = await Task.countDocuments({ user: req.user._id, status: 'completed' });
    const inProgress = await Task.countDocuments({ user: req.user._id, status: 'in-progress' });
    res.json({ total, pending, completed, inProgress });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
