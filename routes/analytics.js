const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const isLoggedIn = require('../middleware/isLoggedIn');

const router = express.Router();

router.use(isLoggedIn);
router.get('/', analyticsController.index);

module.exports = router;
