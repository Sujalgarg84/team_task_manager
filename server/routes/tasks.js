const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getDashboardStats,
} = require('../controllers/taskController');
const { taskValidation, taskUpdateValidation, mongoIdParam } = require('../validators');

// Dashboard stats must be before /:id to avoid route conflict
router.get('/dashboard', auth, getDashboardStats);

router.post('/', auth, roleCheck('admin'), taskValidation, createTask);
router.get('/', auth, getTasks);
router.get('/:id', auth, mongoIdParam, getTask);
router.put('/:id', auth, mongoIdParam, taskUpdateValidation, updateTask);
router.delete('/:id', auth, roleCheck('admin'), mongoIdParam, deleteTask);

module.exports = router;
