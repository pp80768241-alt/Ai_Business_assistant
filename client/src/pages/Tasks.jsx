import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, CheckCircle2, Circle, Clock, Search, X, Calendar, Flag } from 'lucide-react';

const STATUSES = ['all', 'pending', 'in-progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];

function TaskModal({ onClose, onSave, initial }) {
  const [form, setForm] = useState(initial || { title: '', description: '', deadline: '', status: 'pending', priority: 'medium' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title required');
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-white">{initial ? 'Edit Task' : 'New Task'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Title *</label>
            <input className="input" placeholder="Task title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
            <textarea className="input resize-none h-20" placeholder="Optional details..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Deadline</label>
              <input type="date" className="input" value={form.deadline ? form.deadline.slice(0, 10) : ''} onChange={e => setForm({ ...form, deadline: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Priority</label>
              <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Status</label>
            <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Saving...' : initial ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const priorityColor = (p) => p === 'high' ? 'bg-red-500/10 text-red-400' : p === 'medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-500/10 text-gray-400';
const statusColor = (s) => s === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : s === 'in-progress' ? 'bg-brand-500/10 text-brand-400' : 'bg-gray-500/10 text-gray-400';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const params = {};
      if (filter !== 'all') params.status = filter;
      if (search) params.search = search;
      const { data } = await api.get('/tasks', { params });
      setTasks(data);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, [filter, search]);

  const handleSave = async (form) => {
    if (editTask) {
      await api.put(`/tasks/${editTask._id}`, form);
      toast.success('Task updated');
    } else {
      await api.post('/tasks', form);
      toast.success('Task created');
    }
    setEditTask(null);
    fetchTasks();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/tasks/${id}`);
    toast.success('Task deleted');
    fetchTasks();
  };

  const toggleStatus = async (task) => {
    const next = task.status === 'completed' ? 'pending' : 'completed';
    await api.put(`/tasks/${task._id}`, { status: next });
    fetchTasks();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Tasks</h2>
          <p className="text-gray-500 text-sm mt-0.5">{tasks.length} tasks</p>
        </div>
        <button onClick={() => { setEditTask(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input pl-10" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5 glass rounded-xl p-1">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === s ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-16">
          <CheckCircle2 size={40} className="mx-auto mb-3 text-gray-700" />
          <p className="text-gray-500">No tasks found</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4 inline-flex items-center gap-2">
            <Plus size={15} /> Add your first task
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map(task => (
            <div key={task._id} className="card glass-hover group flex items-start gap-4 cursor-pointer"
              onClick={() => { setEditTask(task); setShowModal(true); }}>
              <button onClick={e => { e.stopPropagation(); toggleStatus(task); }}
                className={`mt-0.5 shrink-0 transition-colors ${task.status === 'completed' ? 'text-emerald-400' : 'text-gray-600 hover:text-brand-400'}`}>
                {task.status === 'completed' ? <CheckCircle2 size={20} /> : <Circle size={20} />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-white'}`}>{task.title}</p>
                {task.description && <p className="text-sm text-gray-500 mt-0.5 truncate">{task.description}</p>}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={`badge ${priorityColor(task.priority)}`}>
                    <Flag size={10} />{task.priority}
                  </span>
                  <span className={`badge ${statusColor(task.status)}`}>{task.status}</span>
                  {task.deadline && (
                    <span className="badge bg-surface-600/60 text-gray-400">
                      <Calendar size={10} />{new Date(task.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={e => { e.stopPropagation(); handleDelete(task._id); }}
                className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all shrink-0">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <TaskModal
          initial={editTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
