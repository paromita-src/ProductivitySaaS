import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getTasks, createTask, updateTask, deleteTask } from '../features/tasks/taskSlice';
import axios from 'axios';
import { format } from 'date-fns';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { tasks, isLoading } = useSelector((state) => state.tasks);
  const { user } = useSelector((state) => state.auth);
  
  const [analytics, setAnalytics] = useState(null);
  
  // New task form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    deadline: '',
    priority: 'Medium'
  });

  const [sortBy, setSortBy] = useState('priority'); // 'priority', 'time', 'auto'

  const fetchAnalytics = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const { data } = await axios.get(`${API_URL}/api/analytics`, config);
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics', error);
    }
  };

  useEffect(() => {
    dispatch(getTasks());
    fetchAnalytics();
    
    // Set up polling for analytics just in case, since we don't have sockets for analytics specifically 
    // but the tasks update instantly. We will re-fetch analytics when tasks change.
  }, [dispatch, user.token]);

  useEffect(() => {
    fetchAnalytics();
  }, [tasks]); // Refetch analytics when tasks change to keep it real-time synced

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(createTask(formData));
    setFormData({ title: '', description: '', category: '', deadline: '', priority: 'Medium' });
  };

  const handleStatusUpdate = (task, status) => {
    dispatch(updateTask({ id: task._id, status }));
  };

  const getSortedTasks = () => {
    let sorted = [...tasks];
    
    if (sortBy === 'priority') {
      const priorityMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
      sorted.sort((a, b) => (priorityMap[b.priority] || 0) - (priorityMap[a.priority] || 0));
    } else if (sortBy === 'time') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    // 'auto' uses backend sorting
    
    return sorted;
  };

  return (
    <div className="space-y-8">
      {/* Analytics Section */}
      {analytics && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-indigo-50 p-4 rounded-lg">
            <h3 className="text-indigo-600 text-sm font-bold uppercase">Total Tasks</h3>
            <p className="text-3xl font-black text-indigo-900 mt-2">{analytics.totalTasks}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-green-600 text-sm font-bold uppercase">Completed</h3>
            <p className="text-3xl font-black text-green-900 mt-2">{analytics.completedTasks}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-yellow-600 text-sm font-bold uppercase">Pending</h3>
            <p className="text-3xl font-black text-yellow-900 mt-2">{analytics.pendingTasks}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="text-purple-600 text-sm font-bold uppercase">Most Used Cat.</h3>
            <p className="text-2xl font-black text-purple-900 mt-2 truncate">{analytics.mostUsedCategory}</p>
            <p className="text-xs text-purple-600 mt-1">{analytics.tasksCompletedToday} tasks completed today</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Task Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Create New Task</h3>
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={onChange}
                  required
                  className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={onChange}
                  required
                  rows="3"
                  className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={onChange}
                  required
                  className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                <input
                  type="datetime-local"
                  name="deadline"
                  value={formData.deadline}
                  onChange={onChange}
                  required
                  className="w-full px-3 py-2 rounded border border-gray-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-indigo-700 mb-1">Set Priority</label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={onChange}
                  className="w-full px-3 py-2 rounded border-2 border-indigo-100 focus:border-indigo-500 focus:ring-0 outline-none bg-indigo-50/30 transition-all font-medium"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 rounded font-semibold hover:bg-indigo-700 transition-colors"
              >
                Add Task
              </button>
            </form>
          </div>
        </div>

        {/* Task List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <h3 className="text-xl font-bold text-gray-800">Your Tasks</h3>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-600">Sort by:</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="text-sm border-2 border-gray-100 rounded-lg px-3 py-1.5 focus:border-indigo-500 outline-none border bg-white font-semibold text-gray-700 shadow-sm transition-all cursor-pointer hover:border-gray-200"
              >
                <option value="priority">Sort by Priority</option>
                <option value="time">Sort by Time Added</option>
                <option value="auto">Smart Sort (Default)</option>
              </select>
            </div>
          </div>
          {isLoading ? (
            <p>Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="text-gray-500 bg-white p-6 rounded-xl text-center shadow-sm">No tasks found. Create one!</p>
          ) : (
            getSortedTasks().map(task => (
              <div 
                key={task._id} 
                className={`bg-white p-5 rounded-xl shadow-sm border-l-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all
                  ${task.priorityLabel === 'Overdue' && task.status !== 'Completed' ? 'border-red-500' : 
                    task.priorityLabel === 'High' && task.status !== 'Completed' ? 'border-orange-500' : 
                    task.status === 'Completed' ? 'border-green-500 opacity-60' : 'border-indigo-500'}
                `}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className={`text-lg font-bold ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                      {task.title}
                    </h4>
                    {task.status !== 'Completed' && (
                      <div className="flex gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider
                          ${task.priority === 'High' ? 'bg-red-500 text-white' : 
                            task.priority === 'Medium' ? 'bg-amber-400 text-white' : 'bg-emerald-400 text-white'}
                        `}>
                          {task.priority || 'Medium'}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border
                          ${task.priorityLabel === 'Overdue' ? 'bg-red-50 border-red-200 text-red-600' : 
                            task.priorityLabel === 'High' ? 'bg-orange-50 border-orange-200 text-orange-600' : 
                            task.priorityLabel === 'Medium' ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-50 border-gray-200 text-gray-600'}
                        `}>
                          {task.priorityLabel}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{task.description}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 font-medium">
                    <span className="bg-gray-100 px-2 py-1 rounded">{task.category}</span>
                    <span className="flex items-center">
                      Due: {format(new Date(task.deadline), 'PPp')}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusUpdate(task, e.target.value)}
                    className="flex-1 sm:flex-none text-sm border-gray-300 rounded px-2 py-1.5 focus:ring-indigo-500 outline-none border"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    onClick={() => dispatch(deleteTask(task._id))}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                    title="Delete Task"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
