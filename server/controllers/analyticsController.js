const Task = require('../models/Task');

const getAnalytics = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status !== 'Completed').length;

    // Tasks completed today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tasksCompletedToday = tasks.filter(t => {
      if (t.status !== 'Completed') return false;
      const updatedDate = new Date(t.updatedAt);
      return updatedDate >= today;
    }).length;

    // Category distribution
    const categoryMap = {};
    tasks.forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + 1;
    });

    let mostUsedCategory = 'None';
    let maxCount = 0;
    for (const [cat, count] of Object.entries(categoryMap)) {
      if (count > maxCount) {
        maxCount = count;
        mostUsedCategory = cat;
      }
    }

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      tasksCompletedToday,
      mostUsedCategory,
      categoryDistribution: categoryMap
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAnalytics };
