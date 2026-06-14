const express = require('express');
const progressController = require('../controllers/progressController');
const isLoggedIn = require('../middleware/isLoggedIn');
const { validate, progressSchema } = require('../middleware/validate');

const router = express.Router();

router.use(isLoggedIn);
router.post('/:questionId', validate(progressSchema), progressController.updateProgress);

module.exports = router;
