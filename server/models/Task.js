const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Title is required' },
      len: { args: [1, 150], msg: 'Title too long' }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  },
  projectId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'project_id'
  },
  assignedToId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
    field: 'assigned_to'
  },
  status: {
    type: DataTypes.ENUM('todo', 'in-progress', 'done'),
    allowNull: false,
    defaultValue: 'todo'
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null,
    field: 'due_date'
  },
  createdById: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'created_by'
  }
}, {
  tableName: 'tasks',
  timestamps: true,
  underscored: true
});

// add isOverdue to json output
Task.prototype.toJSON = function() {
  const vals = { ...this.get() };
  vals.isOverdue = vals.dueDate != null && vals.status !== 'done' && new Date(vals.dueDate) < new Date();
  return vals;
};

module.exports = Task;
