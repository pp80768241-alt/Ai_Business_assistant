import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { CheckSquare, Users, Clock, TrendingUp, ArrowRight, Zap, AlertCircle } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub, color, to }) {
  return (
    <Link to={to} className="card group glass-hover block">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} />
        </div>
        <ArrowRight size={16} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value ?? '—'}</div>
      <div className="text-sm font-medium text-gray-400">{label}</div>
      {sub && <div className="text-xs text-gray-600 mt-1">{sub}</div>}
    </Link>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [taskStats, setTaskStats] = useState(null);
  const [customerStats, setCustomerStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/tasks/stats'),
      api.get('/customers/count'),
      api.get('/tasks?status=pending'),
    ]).then(([ts, cs, rt]) => {
      setTaskStats(ts.data);
      setCustomerStats(cs.data);
      setRecentTasks(rt.data.slice(0, 5));
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">{greeting}, {user?.name?.split(' ')[0]} 👋</h2>
        <p className="text-gray-500 mt-1">Here's what's happening with your business today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CheckSquare} label="Total Tasks" value={taskStats?.total}
          sub={`${taskStats?.completed} completed`}
          color="bg-brand-500/15 text-brand-400" to="/tasks"
        />
        <StatCard
          icon={Clock} label="Pending Tasks" value={taskStats?.pending}
          sub={`${taskStats?.inProgress} in progress`}
          color="bg-amber-500/15 text-amber-400" to="/tasks"
        />
        <StatCard
          icon={Users} label="Total Customers" value={customerStats?.total}
          sub={`${customerStats?.active} active`}
          color="bg-emerald-500/15 text-emerald-400" to="/customers"
        />
        <StatCard
          icon={TrendingUp} label="Completion Rate"
          value={taskStats?.total ? `${Math.round((taskStats.completed / taskStats.total) * 100)}%` : '0%'}
          sub="task completion"
          color="bg-purple-500/15 text-purple-400" to="/tasks"
        />
      </div>

      {/* Recent pending tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Pending Tasks</h3>
            <Link to="/tasks" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentTasks.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              <CheckSquare size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No pending tasks</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTasks.map(task => (
                <div key={task._id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/60 hover:bg-surface-700/60 transition-colors">
                  <AlertCircle size={14} className="text-amber-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{task.title}</p>
                    {task.deadline && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Due {new Date(task.deadline).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <span className={`badge text-xs ${
                    task.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                    task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-gray-500/10 text-gray-400'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { to: '/tasks', icon: CheckSquare, label: 'Add new task', color: 'text-brand-400' },
              { to: '/customers', icon: Users, label: 'Add customer', color: 'text-emerald-400' },
              { to: '/notes', icon: Zap, label: 'Write a note', color: 'text-purple-400' },
              { to: '/ai', icon: Zap, label: 'Ask AI assistant', color: 'text-amber-400' },
            ].map(({ to, icon: Icon, label, color }) => (
              <Link key={to} to={to}
                className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/60 hover:bg-surface-700/60 transition-colors group">
                <Icon size={16} className={color} />
                <span className="text-sm text-gray-400 group-hover:text-white transition-colors">{label}</span>
                <ArrowRight size={14} className="ml-auto text-gray-600 group-hover:text-gray-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
