const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { signup, login, getMe, getUsers } = require('../controllers/authController');
const { signupValidation, loginValidation } = require('../validators');

router.post('/signup', signupValidation, signup);
router.post('/login', loginValidation, login);
router.get('/me', auth, getMe);
router.get('/users', auth, getUsers);

module.exports = router;
