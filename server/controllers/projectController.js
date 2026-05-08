const { validationResult } = require('express-validator');
const { Project, User, Task } = require('../models');

// reusable include config
const withMembers = {
  include: [
    { model: User, as: 'createdBy', attributes: ['id', 'name', 'email', 'role'] },
    { model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'], through: { attributes: [] } }
  ]
};

exports.createProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, description } = req.body;

    const project = await Project.create({ name, description, createdById: req.user.id });
    await project.addMember(req.user.id); // creator is always a member

    const result = await Project.findByPk(project.id, withMembers);
    res.status(201).json(result);
  } catch (err) {
    console.error('createProject:', err);
    res.status(500).json({ message: 'Error creating project.' });
  }
};

exports.getProjects = async (req, res) => {
  try {
    let projects = await Project.findAll({ ...withMembers, order: [['created_at', 'DESC']] });

    // members only see their own projects
    if (req.user.role !== 'admin') {
      projects = projects.filter(p => p.members.some(m => m.id === req.user.id));
    }

    res.json(projects);
  } catch (err) {
    console.error('getProjects:', err);
    res.status(500).json({ message: 'Error fetching projects.' });
  }
};

exports.getProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, withMembers);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    const isMember = project.members.some(m => m.id === req.user.id);
    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json(project);
  } catch (err) {
    console.error('getProject:', err);
    res.status(500).json({ message: 'Error fetching project.' });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    const { name, description } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    await project.save();

    const updated = await Project.findByPk(project.id, withMembers);
    res.json(updated);
  } catch (err) {
    console.error('updateProject:', err);
    res.status(500).json({ message: 'Error updating project.' });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    await project.destroy(); // tasks cascade delete
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    console.error('deleteProject:', err);
    res.status(500).json({ message: 'Error deleting project.' });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required.' });

    const project = await Project.findByPk(req.params.id, withMembers);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    const alreadyIn = project.members.some(m => m.id === parseInt(userId));
    if (alreadyIn) return res.status(400).json({ message: 'User is already a member of this project.' });

    await project.addMember(userId);
    const updated = await Project.findByPk(project.id, withMembers);
    res.json(updated);
  } catch (err) {
    console.error('addMember:', err);
    res.status(500).json({ message: 'Error adding member.' });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, withMembers);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    if (project.createdById === parseInt(req.params.userId)) {
      return res.status(400).json({ message: 'Cannot remove the project creator.' });
    }

    await project.removeMember(req.params.userId);
    const updated = await Project.findByPk(project.id, withMembers);
    res.json(updated);
  } catch (err) {
    console.error('removeMember:', err);
    res.status(500).json({ message: 'Error removing member.' });
  }
};
