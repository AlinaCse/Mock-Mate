const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    status: {
      type: String,
      enum: ['unsolved', 'solved', 'revisit'],
      default: 'unsolved'
    },
    attempts: {
      type: Number,
      default: 0
    },
    solvedAttempts: {
      type: Number,
      default: 0
    },
    timeSpent: {
      type: Number,
      default: 0
    },
    lastAttempted: {
      type: Date,
      default: null
    },
    nextReviewDate: {
      type: Date,
      default: null
    },
    intervalDays: {
      type: Number,
      default: 1
    },
    isSolved: {
      type: Boolean,
      default: false
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, questionId: 1 }, { unique: true });
userProgressSchema.index({ nextReviewDate: 1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);
