const User = require('../models/User');
const UserProgress = require('../models/UserProgress');
const Question = require('../models/Question');
const { updateStreak } = require('../services/streak');

function splitCompanies(value) {
  if (!value) return [];
  return value
    .split(',')
    .map((company) => company.trim())
    .filter(Boolean);
}

exports.showRegister = (req, res) => {
  res.render('auth/register', { pageTitle: 'Register' });
};

exports.register = async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      req.flash('error', 'Email is already registered.');
      return res.redirect('/register');
    }

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      targetCompanies: splitCompanies(req.body.targetCompanies)
    });
    await user.save();
    req.session.userId = user._id;
    await updateStreak(user);
    req.flash('success', 'Welcome to MockMate.');
    res.redirect('/dashboard');
  } catch (err) {
    req.flash('error', 'Registration failed. Please try again.');
    res.redirect('/register');
  }
};

exports.showLogin = (req, res) => {
  res.render('auth/login', { pageTitle: 'Login' });
};

exports.login = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/login');
    }

    const validPassword = await user.comparePassword(req.body.password);
    if (!validPassword) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/login');
    }

    req.session.userId = user._id;
    await updateStreak(user);
    req.flash('success', 'Logged in successfully.');
    res.redirect('/dashboard');
  } catch (err) {
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/login');
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
};

exports.dashboard = async (req, res) => {
  try {
    const userId = req.session.userId;
    const today = new Date();
    const dueProgress = await UserProgress.find({
      userId,
      status: 'revisit',
      nextReviewDate: { $lte: today }
    })
      .populate('questionId')
      .sort({ nextReviewDate: 1 });

    const recentProgress = await UserProgress.find({ userId })
      .populate('questionId')
      .sort({ updatedAt: -1 })
      .limit(8);

    const totalQuestions = await Question.countDocuments();
    const solvedCount = await UserProgress.countDocuments({ userId, isSolved: true });

    res.render('dashboard/index', {
      pageTitle: 'Dashboard',
      dueProgress,
      recentProgress,
      stats: {
        totalQuestions,
        solvedCount,
        dueCount: dueProgress.length,
        streak: res.locals.currentUser.streak
      }
    });
  } catch (err) {
    req.flash('error', 'Could not load dashboard.');
    res.redirect('/questions');
  }
};
