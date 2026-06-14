const Question = require('../models/Question');
const UserProgress = require('../models/UserProgress');

function splitCompanies(value) {
  if (!value) return [];
  return value
    .split(',')
    .map((company) => company.trim())
    .filter(Boolean);
}

exports.index = async (req, res) => {
  try {
    const query = {};
    if (req.query.topic) query.topic = req.query.topic;
    if (req.query.difficulty) query.difficulty = req.query.difficulty;
    if (req.query.type) query.type = req.query.type;
    if (req.query.company) query.companies = new RegExp(req.query.company, 'i');
    if (req.query.search) query.$text = { $search: req.query.search };

    const questions = await Question.find(query).sort({ createdAt: -1 });
    res.render('questions/index', {
      pageTitle: 'Questions',
      questions,
      filters: req.query
    });
  } catch (err) {
    req.flash('error', 'Could not load questions.');
    res.redirect('/dashboard');
  }
};

exports.newForm = (req, res) => {
  res.render('questions/new', { pageTitle: 'New Question' });
};

exports.create = async (req, res) => {
  try {
    const question = new Question({
      title: req.body.title,
      description: req.body.description,
      difficulty: req.body.difficulty,
      topic: req.body.topic,
      companies: splitCompanies(req.body.companies),
      type: req.body.type,
      createdBy: req.session.userId
    });
    await question.save();
    req.flash('success', 'Question created.');
    res.redirect(`/questions/${question._id}`);
  } catch (err) {
    req.flash('error', 'Could not create question.');
    res.redirect('/questions/new');
  }
};

exports.show = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('createdBy');
    if (!question) {
      req.flash('error', 'Question not found.');
      return res.redirect('/questions');
    }

    const progress = await UserProgress.findOne({
      userId: req.session.userId,
      questionId: question._id
    });

    res.render('questions/show', {
      pageTitle: question.title,
      question,
      progress
    });
  } catch (err) {
    req.flash('error', 'Could not load question.');
    res.redirect('/questions');
  }
};

exports.update = async (req, res) => {
  try {
    const question = await Question.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.session.userId },
      {
        title: req.body.title,
        description: req.body.description,
        difficulty: req.body.difficulty,
        topic: req.body.topic,
        companies: splitCompanies(req.body.companies),
        type: req.body.type
      },
      { new: true }
    );

    if (!question) {
      req.flash('error', 'Question not found or not editable.');
      return res.redirect('/questions');
    }

    req.flash('success', 'Question updated.');
    res.redirect(`/questions/${question._id}`);
  } catch (err) {
    req.flash('error', 'Could not update question.');
    res.redirect(`/questions/${req.params.id}`);
  }
};

exports.destroy = async (req, res) => {
  try {
    await Question.deleteOne({ _id: req.params.id, createdBy: req.session.userId });
    await UserProgress.deleteMany({ questionId: req.params.id, userId: req.session.userId });
    req.flash('success', 'Question deleted.');
    res.redirect('/questions');
  } catch (err) {
    req.flash('error', 'Could not delete question.');
    res.redirect('/questions');
  }
};
