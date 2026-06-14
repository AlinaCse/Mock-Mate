const Question = require('../models/Question');
const UserProgress = require('../models/UserProgress');
const MockSession = require('../models/MockSession');
const User = require('../models/User');
const { calculateNextReview } = require('../services/spacedRepetition');
const { updateStreak } = require('../services/streak');

function toArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

exports.setup = (req, res) => {
  res.render('mock/setup', { pageTitle: 'Mock Setup' });
};

exports.start = async (req, res) => {
  try {
    const topics = toArray(req.body.topics);
    const difficulty = toArray(req.body.difficulty);
    const company = req.body.company || '';
    const questionCount = Number(req.body.questionCount);

    const match = {};
    if (topics.length) match.topic = { $in: topics };
    if (difficulty.length) match.difficulty = { $in: difficulty };
    if (company) match.companies = new RegExp(company, 'i');

    const questions = await Question.aggregate([{ $match: match }, { $sample: { size: questionCount } }]);
    if (!questions.length) {
      req.flash('error', 'No questions matched those filters.');
      return res.redirect('/mock/setup');
    }

    req.session.mock = {
      questionIds: questions.map((question) => question._id.toString()),
      answers: [],
      currentIndex: 0,
      startedAt: new Date(),
      filters: { topics, difficulty, company, questionCount }
    };

    res.redirect('/mock/session');
  } catch (err) {
    req.flash('error', 'Could not start mock session.');
    res.redirect('/mock/setup');
  }
};

exports.session = async (req, res) => {
  try {
    if (!req.session.mock) {
      req.flash('error', 'Start a mock session first.');
      return res.redirect('/mock/setup');
    }

    const currentIndex = req.session.mock.currentIndex;
    const questionId = req.session.mock.questionIds[currentIndex];
    if (!questionId) return res.redirect('/mock/end');

    const question = await Question.findById(questionId);
    if (!question) {
      req.flash('error', 'Question missing. Ending session.');
      return res.redirect('/mock/end');
    }

    res.render('mock/session', {
      pageTitle: 'Mock Session',
      question,
      currentIndex,
      total: req.session.mock.questionIds.length
    });
  } catch (err) {
    req.flash('error', 'Could not load mock session.');
    res.redirect('/mock/setup');
  }
};

exports.answer = async (req, res) => {
  try {
    if (!req.session.mock) {
      req.flash('error', 'Start a mock session first.');
      return res.redirect('/mock/setup');
    }

    req.session.mock.answers.push({
      questionId: req.body.questionId,
      solved: req.body.solved === 'true',
      timeTaken: Number(req.body.timeTaken || 0)
    });
    req.session.mock.currentIndex += 1;

    if (req.session.mock.currentIndex >= req.session.mock.questionIds.length) {
      return res.redirect('/mock/end');
    }

    res.redirect('/mock/session');
  } catch (err) {
    req.flash('error', 'Could not save answer.');
    res.redirect('/mock/session');
  }
};

exports.end = async (req, res) => {
  try {
    if (!req.session.mock) {
      req.flash('error', 'No active mock session.');
      return res.redirect('/mock/setup');
    }

    const answers = req.session.mock.answers;
    const totalTime = answers.reduce((sum, answer) => sum + Number(answer.timeTaken || 0), 0);
    const solvedCount = answers.filter((answer) => answer.solved).length;
    const score = answers.length ? Math.round((solvedCount / answers.length) * 100) : 0;

    for (const answer of answers) {
      let progress = await UserProgress.findOne({
        userId: req.session.userId,
        questionId: answer.questionId
      });

      if (!progress) {
        progress = new UserProgress({
          userId: req.session.userId,
          questionId: answer.questionId
        });
      }

      progress.timeSpent += Number(answer.timeTaken || 0);
      calculateNextReview(progress, answer.solved);
      await progress.save();
    }

    const mockSession = new MockSession({
      userId: req.session.userId,
      questions: req.session.mock.questionIds,
      answers,
      totalTime,
      score,
      filters: req.session.mock.filters,
      startedAt: req.session.mock.startedAt,
      completedAt: new Date()
    });
    await mockSession.save();

    const user = await User.findById(req.session.userId);
    if (user) await updateStreak(user);

    req.session.mock = null;

    res.render('mock/results', {
      pageTitle: 'Mock Results',
      mockSession
    });
  } catch (err) {
    req.flash('error', 'Could not finish mock session.');
    res.redirect('/mock/setup');
  }
};
