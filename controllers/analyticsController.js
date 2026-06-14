const mongoose = require('mongoose');
const UserProgress = require('../models/UserProgress');
const MockSession = require('../models/MockSession');

exports.index = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.session.userId);
    const weaknesses = await UserProgress.aggregate([
      { $match: { userId } },
      {
        $lookup: {
          from: 'questions',
          localField: 'questionId',
          foreignField: '_id',
          as: 'question'
        }
      },
      { $unwind: '$question' },
      {
        $group: {
          _id: '$question.topic',
          total: { $sum: 1 },
          solved: { $sum: { $cond: ['$isSolved', 1, 0] } },
          avgTime: { $avg: '$timeSpent' }
        }
      },
      {
        $addFields: {
          solveRate: {
            $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$solved', '$total'] }, 100] }]
          }
        }
      },
      { $sort: { solveRate: 1 } }
    ]);

    const mockSessions = await MockSession.find({ userId: req.session.userId }).sort({ completedAt: -1 }).limit(10);

    res.render('analytics/index', {
      pageTitle: 'Analytics',
      weaknesses,
      weaknessesJson: JSON.stringify(weaknesses),
      mockSessions,
      mockSessionsJson: JSON.stringify(mockSessions)
    });
  } catch (err) {
    req.flash('error', 'Could not load analytics.');
    res.redirect('/dashboard');
  }
};
