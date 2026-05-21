import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiEdit2, FiTrash2, FiCheckCircle, FiClock, FiCalendar, FiFlag } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ModernTaskCard = ({ task, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState(task);

  const priorityConfig = {
    low: { color: '#10b981', label: 'Low' },
    medium: { color: '#f59e0b', label: 'Medium' },
    high: { color: '#ef4444', label: 'High' }
  };

  const statusConfig = {
    pending: { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', label: 'Pending' },
    'in-progress': { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', label: 'In Progress' },
    completed: { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', label: 'Completed' }
  };

  if (isEditing) {
    return (
      <motion.div layout className="glass p-6 mb-4">
        <input
          type="text"
          value={editedTask.title}
          onChange={(e) => setEditedTask({...editedTask, title: e.target.value})}
          className="input-modern w-full mb-3"
          placeholder="Task title"
        />
        <textarea
          value={editedTask.description}
          onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
          className="input-modern w-full mb-3"
          rows="3"
          placeholder="Description"
        />
        <div className="flex gap-2">
          <button
            onClick={async () => {
              await onUpdate(task._id, editedTask);
              setIsEditing(false);
              toast.success('Task updated!');
            }}
            className="btn-primary px-4 py-2 text-sm"
          >
            Save Changes
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      whileHover={{ scale: 1.02 }}
      className="mb-4"
    >
      <div className="glass p-6">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-white mb-2">{task.title}</h3>
            <p className="text-white/60 mb-4">{task.description}</p>
            
            <div className="flex flex-wrap gap-3">
              <div 
                className="px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2"
                style={{ backgroundColor: statusConfig[task.status]?.bg, color: statusConfig[task.status]?.color }}
              >
                <FiClock size={12} />
                {statusConfig[task.status]?.label}
              </div>
              
              <div 
                className="px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2"
                style={{ backgroundColor: `${priorityConfig[task.priority]?.color}20`, color: priorityConfig[task.priority]?.color }}
              >
                <FiFlag size={12} />
                {priorityConfig[task.priority]?.label}
              </div>
              
              {task.dueDate && (
                <div className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-white/60 flex items-center gap-2">
                  <FiCalendar size={12} />
                  {new Date(task.dueDate).toLocaleDateString()}
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              {['pending', 'in-progress', 'completed'].map(status => (
                <button
                  key={status}
                  onClick={() => onUpdate(task._id, { ...task, status })}
                  className={`text-xs px-3 py-1 rounded-lg transition ${
                    task.status === status 
                      ? 'bg-purple-500 text-white' 
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {status === 'in-progress' ? 'In Progress' : status}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex gap-2 ml-4">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-purple-400 transition"
            >
              <FiEdit2 />
            </button>
            <button
              onClick={() => {
                onDelete(task._id);
                toast.success('Task deleted');
              }}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-red-400 transition"
            >
              <FiTrash2 />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ModernTaskCard;