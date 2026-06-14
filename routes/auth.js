const express = require('express');
const authController = require('../controllers/authController');
const isLoggedIn = require('../middleware/isLoggedIn');
const { validate, registerSchema, loginSchema } = require('../middleware/validate');

const router = express.Router();

router.get('/', (req, res) => {
  res.redirect(req.session.userId ? '/dashboard' : '/login');
});
router.get('/register', authController.showRegister);
router.post('/register', validate(registerSchema), authController.register);
router.get('/login', authController.showLogin);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/dashboard', isLoggedIn, authController.dashboard);

module.exports = router;
