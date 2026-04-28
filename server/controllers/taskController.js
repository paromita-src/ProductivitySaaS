const Task = require('../models/Task');
const { getIo } = require('../sockets/socket');
const { mapTasksWithPriority } = require('../services/priorityService');

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id });
    const prioritizedTasks = mapTasksWithPriority(tasks);
    res.json(prioritizedTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, category, deadline, priority } = req.body;
    
    if (!title || !description || !category || !deadline) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const task = new Task({
      title,
      description,
      category,
      deadline,
      priority: priority || 'Medium',
      user: req.user._id
    });

    const createdTask = await task.save();
    
    // Emit real-time event to the specific user's room
    getIo().to(req.user._id.toString()).emit('taskCreated', createdTask);
    
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { title, description, category, status, deadline, priority } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    task.title = title || task.title;
    task.description = description || task.description;
    task.category = category || task.category;
    task.status = status || task.status;
    task.deadline = deadline || task.deadline;
    task.priority = priority || task.priority;

    const updatedTask = await task.save();
    
    // Emit event
    getIo().to(req.user._id.toString()).emit('taskUpdated', updatedTask);

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await task.deleteOne();
    
    // Emit event
    getIo().to(req.user._id.toString()).emit('taskDeleted', req.params.id);

    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
