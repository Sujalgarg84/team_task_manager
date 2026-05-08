const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/projectController');
const { projectValidation, mongoIdParam } = require('../validators');

router.post('/', auth, roleCheck('admin'), projectValidation, createProject);
router.get('/', auth, getProjects);
router.get('/:id', auth, mongoIdParam, getProject);
router.put('/:id', auth, roleCheck('admin'), mongoIdParam, projectValidation, updateProject);
router.delete('/:id', auth, roleCheck('admin'), mongoIdParam, deleteProject);
router.post('/:id/members', auth, roleCheck('admin'), addMember);
router.delete('/:id/members/:userId', auth, roleCheck('admin'), removeMember);

module.exports = router;
