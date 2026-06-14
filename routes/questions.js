const express = require('express');
const questionController = require('../controllers/questionController');
const isLoggedIn = require('../middleware/isLoggedIn');
const { validate, questionSchema } = require('../middleware/validate');

const router = express.Router();

router.use(isLoggedIn);
router.get('/', questionController.index);
router.get('/new', questionController.newForm);
router.post('/', validate(questionSchema), questionController.create);
router.get('/:id', questionController.show);
router.put('/:id', validate(questionSchema), questionController.update);
router.delete('/:id', questionController.destroy);

module.exports = router;
