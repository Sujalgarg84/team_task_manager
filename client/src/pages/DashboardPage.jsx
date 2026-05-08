import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../api';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  FolderKanban,
  TrendingUp,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format, isPast } from 'date-fns';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await tasksAPI.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats?.totalTasks || 0,
      icon: ListTodo,
      color: 'from-primary-500 to-violet-500',
      shadow: 'shadow-primary-500/20',
      bg: 'bg-primary-50 dark:bg-primary-500/10',
      iconColor: 'text-primary-500',
    },
    {
      label: 'Completed',
      value: stats?.completedTasks || 0,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-teal-500',
      shadow: 'shadow-emerald-500/20',
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconColor: 'text-emerald-500',
    },
    {
      label: 'In Progress',
      value: stats?.inProgressTasks || 0,
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-500/20',
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      iconColor: 'text-amber-500',
    },
    {
      label: 'Overdue',
      value: stats?.overdueTasks || 0,
      icon: AlertTriangle,
      color: 'from-rose-500 to-pink-500',
      shadow: 'shadow-rose-500/20',
      bg: 'bg-rose-50 dark:bg-rose-500/10',
      iconColor: 'text-rose-500',
    },
  ];

  const pieData = [
    { name: 'Todo', value: stats?.todoTasks || 0, color: '#94a3b8' },
    { name: 'In Progress', value: stats?.inProgressTasks || 0, color: '#f59e0b' },
    { name: 'Completed', value: stats?.completedTasks || 0, color: '#10b981' },
  ].filter((d) => d.value > 0);

  const barData = [
    { name: 'Todo', count: stats?.todoTasks || 0, fill: '#94a3b8' },
    { name: 'In Progress', count: stats?.inProgressTasks || 0, fill: '#f59e0b' },
    { name: 'Done', count: stats?.completedTasks || 0, fill: '#10b981' },
    { name: 'Overdue', count: stats?.overdueTasks || 0, fill: '#ef4444' },
  ];

  const getStatusBadge = (status) => {
    const map = {
      todo: 'badge-todo',
      'in-progress': 'badge-in-progress',
      done: 'badge-done',
    };
    return map[status] || 'badge-todo';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 dark:text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">
            Here's what's happening with your projects today.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400">
          <CalendarDays className="w-4 h-4" />
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map(({ label, value, icon: Icon, bg, iconColor, shadow }, i) => (
          <div
            key={label}
            className={`glass-card p-6 hover:scale-[1.02] transition-all duration-300 animate-slide-up`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${iconColor}`} />
              </div>
              <TrendingUp className="w-4 h-4 text-surface-300 dark:text-surface-600" />
            </div>
            <p className="text-3xl font-bold text-surface-900 dark:text-white">{value}</p>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">
            Task Distribution
          </h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => (
                    <span className="text-sm text-surface-600 dark:text-surface-300">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[280px] text-surface-400">
              No tasks yet — create your first project!
            </div>
          )}
        </div>

        {/* Bar chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">
            Task Status Overview
          </h3>
          {stats?.totalTasks > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[280px] text-surface-400">
              No data to display yet.
            </div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My tasks */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-surface-900 dark:text-white">
              My Tasks
            </h3>
            <Link
              to="/tasks"
              className="text-sm text-primary-500 hover:text-primary-400 font-medium flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats?.myTasks?.length > 0 ? (
            <div className="space-y-3">
              {stats.myTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-white truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-surface-400 dark:text-surface-500">
                      {task.project?.name}
                      {task.dueDate && (
                        <span className={isPast(new Date(task.dueDate)) && task.status !== 'done' ? ' text-rose-500' : ''}>
                          {' '}· Due {format(new Date(task.dueDate), 'MMM d')}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${getStatusBadge(task.status)}`}>
                    {task.status === 'in-progress' ? 'In Progress' : task.status === 'todo' ? 'Todo' : 'Done'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-surface-400 dark:text-surface-500 text-center py-8">
              No tasks assigned to you yet.
            </p>
          )}
        </div>

        {/* Quick stats */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">
            Quick Overview
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center">
                  <FolderKanban className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900 dark:text-white">Total Projects</p>
                  <p className="text-xs text-surface-400">Active workspaces</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-surface-900 dark:text-white">{stats?.projectCount || 0}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900 dark:text-white">Completion Rate</p>
                  <p className="text-xs text-surface-400">Overall progress</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-emerald-500">
                {stats?.totalTasks > 0
                  ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
                  : 0}
                %
              </p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900 dark:text-white">Pending Tasks</p>
                  <p className="text-xs text-surface-400">Need attention</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-amber-500">{stats?.pendingTasks || 0}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
