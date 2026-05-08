import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectsAPI, authAPI } from '../api';
import {
  Plus,
  FolderKanban,
  Users,
  Trash2,
  Edit3,
  X,
  UserPlus,
  UserMinus,
  Calendar,
  Search,
} from 'lucide-react';
import { format } from 'date-fns';

const ProjectsPage = () => {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [showMemberModal, setShowMemberModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await projectsAPI.getAll();
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await authAPI.getUsers();
      setAllUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editProject) {
        await projectsAPI.update(editProject.id, formData);
      } else {
        await projectsAPI.create(formData);
      }
      await fetchProjects();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save project.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await projectsAPI.delete(id);
      await fetchProjects();
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  const handleAddMember = async (projectId, userId) => {
    try {
      await projectsAPI.addMember(projectId, userId);
      await fetchProjects();
    } catch (err) {
      console.error('Failed to add member:', err);
    }
  };

  const handleRemoveMember = async (projectId, userId) => {
    try {
      await projectsAPI.removeMember(projectId, userId);
      await fetchProjects();
    } catch (err) {
      console.error('Failed to remove member:', err);
    }
  };

  const openCreateModal = () => {
    setEditProject(null);
    setFormData({ name: '', description: '' });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditProject(project);
    setFormData({ name: project.name, description: project.description });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditProject(null);
    setFormData({ name: '', description: '' });
    setError('');
  };

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <h1 className="text-3xl font-bold text-surface-900 dark:text-white">Projects</h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">
            {projects.length} project{projects.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10 py-2.5 w-60"
            />
          </div>
          {isAdmin && (
            <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              New Project
            </button>
          )}
        </div>
      </div>

      {/* Projects grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project, i) => (
            <div
              key={project.id}
              className="glass-card p-6 hover:scale-[1.01] transition-all duration-300 animate-slide-up group"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-violet-500 flex items-center justify-center shadow-lg shadow-primary-500/20">
                  <FolderKanban className="w-6 h-6 text-white" />
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(project)}
                      className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-primary-500 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-2 truncate">
                {project.name}
              </h3>
              <p className="text-sm text-surface-500 dark:text-surface-400 mb-4 line-clamp-2 min-h-[40px]">
                {project.description || 'No description'}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-surface-100 dark:border-surface-700/50">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {project.members?.slice(0, 4).map((member) => (
                      <div
                        key={member.id}
                        className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-surface-800"
                        title={member.name}
                      >
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {project.members?.length > 4 && (
                      <div className="w-7 h-7 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center text-surface-500 text-xs font-bold border-2 border-white dark:border-surface-800">
                        +{project.members.length - 4}
                      </div>
                    )}
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => setShowMemberModal(project)}
                      className="w-7 h-7 rounded-full border-2 border-dashed border-surface-300 dark:border-surface-600 flex items-center justify-center text-surface-400 hover:text-primary-500 hover:border-primary-500 transition-colors"
                      title="Manage members"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-surface-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(project.createdAt), 'MMM d')}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <FolderKanban className="w-16 h-16 text-surface-300 dark:text-surface-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-surface-700 dark:text-surface-300 mb-2">
            {searchQuery ? 'No projects found' : 'No projects yet'}
          </h3>
          <p className="text-sm text-surface-400 dark:text-surface-500 mb-6">
            {searchQuery
              ? 'Try a different search term.'
              : isAdmin
              ? 'Create your first project to get started.'
              : 'Ask an admin to add you to a project.'}
          </p>
          {isAdmin && !searchQuery && (
            <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Project
            </button>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-surface-900 dark:text-white">
                {editProject ? 'Edit Project' : 'New Project'}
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
                <label className="input-label">Project Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="My Awesome Project"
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
                  placeholder="Brief project description..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editProject ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Management Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md p-6 animate-scale-in max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-surface-900 dark:text-white">
                Manage Members
              </h2>
              <button
                onClick={() => setShowMemberModal(null)}
                className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-surface-500 dark:text-surface-400 mb-4">
              {showMemberModal.name}
            </p>

            {/* Current members */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-3">
                Current Members ({showMemberModal.members?.length || 0})
              </h4>
              <div className="space-y-2">
                {showMemberModal.members?.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-surface-900 dark:text-white">{member.name}</p>
                        <p className="text-xs text-surface-400">{member.email}</p>
                      </div>
                    </div>
                    {member.id !== showMemberModal.createdBy?.id && (
                      <button
                        onClick={async () => {
                          await handleRemoveMember(showMemberModal.id, member.id);
                          const updated = projects.find((p) => p.id === showMemberModal.id);
                          if (updated) setShowMemberModal(updated);
                        }}
                        className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 text-surface-400 hover:text-rose-500 transition-colors"
                        title="Remove member"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add members */}
            <div>
              <h4 className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-3">
                Add Members
              </h4>
              <div className="space-y-2">
                {allUsers
                  .filter((u) => !showMemberModal.members?.some((m) => m.id === u.id))
                  .map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center text-surface-500 text-sm font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-surface-900 dark:text-white">{user.name}</p>
                          <p className="text-xs text-surface-400">{user.email} · {user.role}</p>
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          await handleAddMember(showMemberModal.id, user.id);
                          const updated = projects.find((p) => p.id === showMemberModal.id);
                          if (updated) setShowMemberModal(updated);
                        }}
                        className="p-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-500/10 text-surface-400 hover:text-primary-500 transition-colors"
                        title="Add member"
                      >
                        <UserPlus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                {allUsers.filter(
                  (u) => !showMemberModal.members?.some((m) => m.id === u.id)
                ).length === 0 && (
                  <p className="text-sm text-surface-400 text-center py-4">
                    All users are already members.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
