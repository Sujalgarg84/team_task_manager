const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Task, Project, User } = require('../models');

const withDetails = {
  include: [
    { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email', 'role'] },
    { model: Project, as: 'project', attributes: ['id', 'name'] },
    { model: User, as: 'createdBy', attributes: ['id', 'name', 'email'] }
  ]
};

// helper - get project ids for a user
async function getUserProjectIds(userId) {
  const projects = await Project.findAll({
    include: [{ model: User, as: 'members', where: { id: userId }, attributes: [] }],
    attributes: ['id']
  });
  return projects.map(p => p.id);
}

exports.createTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, description, project, assignedTo, status, dueDate } = req.body;

    const proj = await Project.findByPk(project, {
      include: [{ model: User, as: 'members', attributes: ['id'], through: { attributes: [] } }]
    });
    if (!proj) return res.status(404).json({ message: 'Project not found.' });

    if (assignedTo) {
      const isMember = proj.members.some(m => m.id === parseInt(assignedTo));
      if (!isMember) {
        return res.status(400).json({ message: 'Assigned user must be a project member.' });
      }
    }

    const task = await Task.create({
      title,
      description,
      projectId: project,
      assignedToId: assignedTo || null,
      status: status || 'todo',
      dueDate: dueDate || null,
      createdById: req.user.id
    });

    const full = await Task.findByPk(task.id, withDetails);
    res.status(201).json(full);
  } catch (err) {
    console.error('createTask:', err);
    res.status(500).json({ message: 'Error creating task.' });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { project, status, assignedTo } = req.query;
    const where = {};

    if (project) where.project_id = project;
    if (status) where.status = status;
    if (assignedTo) where.assigned_to = assignedTo;

    if (req.user.role !== 'admin') {
      const ids = await getUserProjectIds(req.user.id);
      where[Op.or] = [
        { project_id: { [Op.in]: ids } },
        { assigned_to: req.user.id }
      ];
    }

    const tasks = await Task.findAll({ where, ...withDetails, order: [['created_at', 'DESC']] });
    res.json(tasks);
  } catch (err) {
    console.error('getTasks:', err);
    res.status(500).json({ message: 'Error fetching tasks.' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    let where = {};

    if (req.user.role !== 'admin') {
      const ids = await getUserProjectIds(req.user.id);
      where[Op.or] = [
        { project_id: { [Op.in]: ids } },
        { assigned_to: req.user.id }
      ];
    }

    const all = await Task.findAll({ where });
    const now = new Date();

    const totalTasks = all.length;
    const completedTasks = all.filter(t => t.status === 'done').length;
    const pendingTasks = all.filter(t => t.status !== 'done').length;
    const todoTasks = all.filter(t => t.status === 'todo').length;
    const inProgressTasks = all.filter(t => t.status === 'in-progress').length;
    const overdueTasks = all.filter(t => t.dueDate && t.status !== 'done' && new Date(t.dueDate) < now).length;

    const myTasks = await Task.findAll({
      where: { assigned_to: req.user.id },
      include: [
        { model: Project, as: 'project', attributes: ['id', 'name'] },
        { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email'] }
      ],
      order: [['due_date', 'ASC']],
      limit: 10
    });

    const recentTasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] }
      ],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    let projectCount;
    if (req.user.role === 'admin') {
      projectCount = await Project.count();
    } else {
      const ids = await getUserProjectIds(req.user.id);
      projectCount = ids.length;
    }

    res.json({
      totalTasks, completedTasks, pendingTasks,
      overdueTasks, todoTasks, inProgressTasks,
      projectCount, myTasks, recentTasks
    });
  } catch (err) {
    console.error('getDashboardStats:', err);
    res.status(500).json({ message: 'Error fetching stats.' });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, withDetails);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json(task);
  } catch (err) {
    console.error('getTask:', err);
    res.status(500).json({ message: 'Error fetching task.' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    if (req.user.role === 'member') {
      if (!req.body.status) {
        return res.status(403).json({ message: 'Members can only update task status.' });
      }
      task.status = req.body.status;
    } else {
      const { title, description, assignedTo, status, dueDate } = req.body;
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignedTo !== undefined) task.assignedToId = assignedTo;
      if (status) task.status = status;
      if (dueDate !== undefined) task.dueDate = dueDate;
    }

    await task.save();
    const updated = await Task.findByPk(task.id, withDetails);
    res.json(updated);
  } catch (err) {
    console.error('updateTask:', err);
    res.status(500).json({ message: 'Error updating task.' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    await task.destroy();
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    console.error('deleteTask:', err);
    res.status(500).json({ message: 'Error deleting task.' });
  }
};
