const Joi = require('joi');

const topics = ['Arrays', 'Strings', 'LinkedList', 'Trees', 'Graphs', 'DP', 'OS', 'DBMS', 'Networks', 'SystemDesign', 'OOP', 'Other'];
const difficulties = ['Easy', 'Medium', 'Hard'];

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      req.flash('error', error.details.map((detail) => detail.message).join(' '));
      return res.redirect(req.get('referer') || '/dashboard');
    }

    req.body = value;
    next();
  };
}

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).required(),
  targetCompanies: Joi.string().allow('').optional()
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required()
});

const questionSchema = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  difficulty: Joi.string().valid(...difficulties).required(),
  topic: Joi.string().valid(...topics).required(),
  companies: Joi.string().allow('').optional(),
  type: Joi.string().valid('Coding', 'Theory', 'MCQ').required()
});

const progressSchema = Joi.object({
  status: Joi.string().valid('unsolved', 'solved', 'revisit').required(),
  timeSpent: Joi.number().min(0).default(0),
  notes: Joi.string().allow('').optional()
});

const mockSetupSchema = Joi.object({
  topics: Joi.alternatives().try(Joi.array().items(Joi.string().valid(...topics)), Joi.string().valid(...topics)).optional(),
  difficulty: Joi.alternatives().try(Joi.array().items(Joi.string().valid(...difficulties)), Joi.string().valid(...difficulties)).optional(),
  company: Joi.string().allow('').optional(),
  questionCount: Joi.number().integer().min(1).max(50).required()
});

const mockAnswerSchema = Joi.object({
  questionId: Joi.string().required(),
  solved: Joi.string().valid('true', 'false').required(),
  timeTaken: Joi.number().min(0).default(0)
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  questionSchema,
  progressSchema,
  mockSetupSchema,
  mockAnswerSchema
};
