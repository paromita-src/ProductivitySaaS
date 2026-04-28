// Calculate priority based on deadline and status
const calculatePriority = (task) => {
  if (task.status === 'Completed') return { score: -1, label: 'Completed' };
  
  const now = new Date();
  const deadline = new Date(task.deadline);
  const timeDiff = deadline.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

  if (daysDiff < 0) {
    return { score: 10000 + Math.abs(daysDiff), label: 'Overdue' }; // higher absolute day difference = even higher priority
  } else if (daysDiff === 0) {
    return { score: 1000, label: 'High' }; // Due today
  } else if (daysDiff <= 2) {
    return { score: 500 - daysDiff, label: 'High' }; // Due in 1-2 days
  } else if (daysDiff <= 7) {
    return { score: 100 - daysDiff, label: 'Medium' }; // Due in 3-7 days
  } else {
    return { score: 10 - daysDiff, label: 'Low' }; // Due in > 7 days
  }
};

const mapTasksWithPriority = (tasks) => {
  const mappedTasks = tasks.map(task => {
    const priority = calculatePriority(task);
    return {
      ...task.toObject(),
      priorityScore: priority.score,
      priorityLabel: priority.label
    };
  });

  // Sort: Highest score first. If same score, sort by created date (earliest first)
  mappedTasks.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  return mappedTasks;
};

module.exports = { calculatePriority, mapTasksWithPriority };
