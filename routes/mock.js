const express = require('express');
const mockController = require('../controllers/mockController');
const isLoggedIn = require('../middleware/isLoggedIn');
const { validate, mockSetupSchema, mockAnswerSchema } = require('../middleware/validate');

const router = express.Router();

router.use(isLoggedIn);
router.get('/setup', mockController.setup);
router.post('/start', validate(mockSetupSchema), mockController.start);
router.get('/session', mockController.session);
router.post('/answer', validate(mockAnswerSchema), mockController.answer);
router.get('/end', mockController.end);

module.exports = router;
