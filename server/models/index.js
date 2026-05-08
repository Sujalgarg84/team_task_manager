const { sequelize } = require('../config/db');
const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');

Project.belongsTo(User, { foreignKey: 'created_by', as: 'createdBy' });
User.hasMany(Project, { foreignKey: 'created_by', as: 'createdProjects' });

// many-to-many for project members
Project.belongsToMany(User, {
  through: 'project_members',
  foreignKey: 'project_id',
  otherKey: 'user_id',
  as: 'members'
});
User.belongsToMany(Project, {
  through: 'project_members',
  foreignKey: 'user_id',
  otherKey: 'project_id',
  as: 'projects'
});

Task.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });
Project.hasMany(Task, { foreignKey: 'project_id', as: 'tasks', onDelete: 'CASCADE' });

Task.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignedTo' });
User.hasMany(Task, { foreignKey: 'assigned_to', as: 'assignedTasks' });

Task.belongsTo(User, { foreignKey: 'created_by', as: 'createdBy' });
User.hasMany(Task, { foreignKey: 'created_by', as: 'createdTasks' });

module.exports = { sequelize, User, Project, Task };
