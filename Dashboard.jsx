import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ModernTaskCard from '../components/ModernTaskCard';
import { FiLogOut, FiPlus, FiCheckCircle, FiClock, FiList, FiX, FiTarget } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: ''
  });
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title || !newTask.description || !newTask.dueDate) {
      toast.error('Please fill all fields');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/tasks`, newTask, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks([response.data, ...tasks]);
      setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
      setShowAddTask(false);
      toast.success('Task created! 🎉');
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const updateTask = async (id, updatedData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(`${API_URL}/api/tasks/${id}`, updatedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(tasks.map(task => task._id === id ? response.data : task));
      toast.success('Task updated!');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const deleteTask = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(tasks.filter(task => task._id !== id));
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length
  };

  const completionRate = stats.total > 0 ? (stats.completed / stats.total * 100).toFixed(0) : 0;

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />
      
      <header className="glass sticky top-4 mx-4 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <FiTarget className="text-white" />
              </div>
              <h1 className="text-2xl font-bold gradient-text">TaskFlow</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <p className="text-white font-medium">{user?.name}</p>
                <p className="text-white/40 text-sm">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-red-400 transition"
              >
                <FiLogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass p-6">
            <p className="text-white/60 text-sm mb-1">Total Tasks</p>
            <p className="text-3xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="glass p-6">
            <p className="text-white/60 text-sm mb-1">Completed</p>
            <p className="text-3xl font-bold text-green-400">{stats.completed}</p>
          </div>
          <div className="glass p-6">
            <p className="text-white/60 text-sm mb-1">In Progress</p>
            <p className="text-3xl font-bold text-blue-400">{stats.inProgress}</p>
          </div>
          <div className="glass p-6">
            <p className="text-white/60 text-sm mb-1">Completion</p>
            <p className="text-3xl font-bold text-purple-400">{completionRate}%</p>
          </div>
        </div>

        <div className="glass p-6 mb-8 bg-gradient-to-r from-purple-500/20 to-pink-500/20">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">
                Welcome back, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p className="text-white/60">
                You have {stats.pending} pending tasks. Let's get things done!
              </p>
            </div>
            <button
              onClick={() => setShowAddTask(true)}
              className="btn-primary flex items-center gap-2"
            >
              <FiPlus />
              New Task
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['all', 'pending', 'in-progress', 'completed'].map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-5 py-2 rounded-xl transition-all duration-300 ${
                filter === filterType
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {filterType === 'all' ? 'All Tasks' : 
               filterType === 'in-progress' ? 'In Progress' : 
               filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {showAddTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setShowAddTask(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass p-8 w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold gradient-text">Create New Task</h2>
                  <button onClick={() => setShowAddTask(false)} className="text-white/60 hover:text-white">
                    <FiX size={24} />
                  </button>
                </div>
                
                <form onSubmit={createTask} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Task title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    className="input-modern w-full"
                    required
                  />
                  <textarea
                    placeholder="Description"
                    value={newTask.description}
                    onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                    className="input-modern w-full"
                    rows="4"
                    required
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                    className="input-modern w-full"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                    className="input-modern w-full"
                    required
                  />
                  <div className="flex gap-3 pt-4">
                    <button type="submit" className="btn-primary flex-1">
                      Create Task
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddTask(false)}
                      className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          {loading ? (
            <div className="glass p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
              <p className="text-white/60">Loading your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="glass p-12 text-center">
              <FiTarget className="text-6xl text-white/20 mx-auto mb-4" />
              <p className="text-white/60 text-lg">No tasks yet. Create your first task!</p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredTasks.map(task => (
                <ModernTaskCard key={task._id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;