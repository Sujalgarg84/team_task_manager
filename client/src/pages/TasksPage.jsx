import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, projectsAPI, authAPI } from '../api';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import {
  Plus,
  X,
  Trash2,
  Edit3,
  LayoutGrid,
  List,
  Search,
  Filter,
  Calendar,
  User as UserIcon,
  AlertTriangle,
} from 'lucide-react';
import { format, isPast } from 'date-fns';

const statusColumns = [
  { id: 'todo', label: 'To Do', color: 'bg-surface-400', dotColor: 'bg-surface-400' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-amber-500', dotColor: 'bg-amber-500' },
  { id: 'done', label: 'Done', color: 'bg-emerald-500', dotColor: 'bg-emerald-500' },
];

const TasksPage = () => {
  const { isAdmin, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [view, setView] = useState('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    assignedTo: '',
    status: 'todo',
    dueDate: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes, usersRes] = await Promise.all([
        tasksAPI.getAll(),
        projectsAPI.getAll(),
        authAPI.getUsers(),
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
      setAllUsers(usersRes.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...formData,
        assignedTo: formData.assignedTo || null,
        dueDate: formData.dueDate || null,
      };

      if (editTask) {
        await tasksAPI.update(editTask.id, payload);
      } else {
        await tasksAPI.create(payload);
      }
      await fetchData();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save task.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      await fetchData();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await tasksAPI.update(taskId, { status: newStatus });
      await fetchData();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;
    await handleStatusChange(parseInt(draggableId), newStatus);
  };

  const openCreateModal = () => {
    setEditTask(null);
    setFormData({
      title: '',
      description: '',
      project: projects[0]?.id || '',
      assignedTo: '',
      status: 'todo',
      dueDate: '',
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      project: task.project?.id || '',
      assignedTo: task.assignedTo?.id || '',
      status: task.status,
      dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
    });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditTask(null);
    setError('');
  };

  const filteredTasks = tasks.filter((t) => {
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (filterProject && t.project?.id !== parseInt(filterProject)) return false;
    if (filterStatus && t.status !== filterStatus) return false;
    return true;
  });

  const getTasksByStatus = (status) =>
    filteredTasks.filter((t) => t.status === status);

  const getStatusBadge = (status) => {
    const map = {
      todo: 'badge-todo',
      'in-progress': 'badge-in-progress',
      done: 'badge-done',
    };
    return map[status] || 'badge-todo';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 dark:text-white">Tasks</h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex items-center bg-surface-100 dark:bg-surface-800 rounded-xl p-1">
            <button
              onClick={() => setView('kanban')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'kanban'
                  ? 'bg-white dark:bg-surface-700 text-primary-500 shadow-sm'
                  : 'text-surface-400 hover:text-surface-600'
              }`}
              title="Kanban view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-colors ${
                view === 'list'
                  ? 'bg-white dark:bg-surface-700 text-primary-500 shadow-sm'
                  : 'text-surface-400 hover:text-surface-600'
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {isAdmin && (
            <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              New Task
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10 py-2"
          />
        </div>
        <select
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value)}
          className="input-field py-2 w-auto min-w-[150px]"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field py-2 w-auto min-w-[140px]"
        >
          <option value="">All Status</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Kanban View */}
      {view === 'kanban' ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {statusColumns.map((col) => (
              <div key={col.id} className="kanban-column">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                    <h3 className="font-semibold text-surface-900 dark:text-white">{col.label}</h3>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface-200 dark:bg-surface-700 text-surface-500">
                      {getTasksByStatus(col.id).length}
                    </span>
                  </div>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`space-y-3 min-h-[100px] rounded-xl transition-colors ${
                        snapshot.isDraggingOver ? 'bg-primary-50/50 dark:bg-primary-500/5' : ''
                      }`}
                    >
                      {getTasksByStatus(col.id).map((task, index) => (
                        <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`glass-card p-4 cursor-grab active:cursor-grabbing group transition-shadow ${
                                snapshot.isDragging ? 'shadow-2xl ring-2 ring-primary-500/30' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="text-sm font-semibold text-surface-900 dark:text-white flex-1 pr-2">
                                  {task.title}
                                </h4>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {(isAdmin || task.assignedTo?.id === user?.id) && (
                                    <button
                                      onClick={() => openEditModal(task)}
                                      className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-primary-500"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {isAdmin && (
                                    <button
                                      onClick={() => handleDelete(task.id)}
                                      className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-rose-500"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {task.description && (
                                <p className="text-xs text-surface-500 dark:text-surface-400 mb-3 line-clamp-2">
                                  {task.description}
                                </p>
                              )}

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {task.project?.name && (
                                    <span className="text-xs px-2 py-0.5 rounded-md bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium">
                                      {task.project.name}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {task.dueDate && (
                                    <span
                                      className={`text-xs flex items-center gap-1 ${
                                        isPast(new Date(task.dueDate)) && task.status !== 'done'
                                          ? 'text-rose-500'
                                          : 'text-surface-400'
                                      }`}
                                    >
                                      {isPast(new Date(task.dueDate)) && task.status !== 'done' && (
                                        <AlertTriangle className="w-3 h-3" />
                                      )}
                                      <Calendar className="w-3 h-3" />
                                      {format(new Date(task.dueDate), 'MMM d')}
                                    </span>
                                  )}
                                  {task.assignedTo && (
                                    <div
                                      className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold"
                                      title={task.assignedTo.name}
                                    >
                                      {task.assignedTo.name.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      ) : (
        /* List View */
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Task</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Project</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Assignee</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Due Date</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-surface-900 dark:text-white">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-surface-400 mt-0.5 truncate max-w-xs">{task.description}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs px-2 py-1 rounded-md bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium">
                        {task.project?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {task.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
                            {task.assignedTo.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm text-surface-700 dark:text-surface-300">
                            {task.assignedTo.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-surface-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${getStatusBadge(task.status)}`}>
                        {task.status === 'in-progress' ? 'In Progress' : task.status === 'todo' ? 'Todo' : 'Done'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {task.dueDate ? (
                        <span
                          className={`text-sm flex items-center gap-1 ${
                            isPast(new Date(task.dueDate)) && task.status !== 'done'
                              ? 'text-rose-500 font-medium'
                              : 'text-surface-500 dark:text-surface-400'
                          }`}
                        >
                          {isPast(new Date(task.dueDate)) && task.status !== 'done' && (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          )}
                          {format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </span>
                      ) : (
                        <span className="text-xs text-surface-400">No date</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        {(isAdmin || task.assignedTo?.id === user?.id) && (
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-primary-500 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(task.id)}
                            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-surface-400">
                      No tasks found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-lg p-6 animate-scale-in max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-surface-900 dark:text-white">
                {editTask ? 'Edit Task' : 'New Task'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 mb-4 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm border border-rose-200 dark:border-rose-500/30">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="input-label">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  placeholder="Task title"
                  required
                />
              </div>

              <div>
                <label className="input-label">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Task description..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Project</label>
                  <select
                    value={formData.project}
                    onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                    className="input-field"
                    required
                    disabled={!!editTask}
                  >
                    <option value="">Select project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="input-label">Assign To</label>
                  <select
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Unassigned</option>
                    {allUsers.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div>
                  <label className="input-label">Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksPage;
