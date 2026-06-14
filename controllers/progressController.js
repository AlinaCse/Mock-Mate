const UserProgress = require('../models/UserProgress');
const Question = require('../models/Question');
const User = require('../models/User');
const { calculateNextReview } = require('../services/spacedRepetition');
const { updateStreak } = require('../services/streak');

exports.updateProgress = async (req, res) => {
  try {
    const question = await Question.findById(req.params.questionId);
    if (!question) {
      req.flash('error', 'Question not found.');
      return res.redirect('/questions');
    }

    let progress = await UserProgress.findOne({
      userId: req.session.userId,
      questionId: question._id
    });

    if (!progress) {
      progress = new UserProgress({
        userId: req.session.userId,
        questionId: question._id
      });
    }

    progress.timeSpent += Number(req.body.timeSpent || 0);
    progress.notes = req.body.notes || '';
    calculateNextReview(progress, req.body.status === 'solved');
    if (req.body.status === 'unsolved') {
      progress.status = 'unsolved';
      progress.isSolved = false;
    }

    await progress.save();

    const user = await User.findById(req.session.userId);
    if (user) await updateStreak(user);

    req.flash('success', 'Progress saved.');
    res.redirect(`/questions/${question._id}`);
  } catch (err) {
    req.flash('error', 'Could not save progress.');
    res.redirect(`/questions/${req.params.questionId}`);
  }
};
