const mongoose = require('mongoose');

const mockSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    questions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question'
      }
    ],
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Question',
          required: true
        },
        solved: {
          type: Boolean,
          default: false
        },
        timeTaken: {
          type: Number,
          default: 0
        }
      }
    ],
    totalTime: {
      type: Number,
      default: 0
    },
    score: {
      type: Number,
      default: 0
    },
    filters: {
      topics: [String],
      difficulty: [String],
      company: String,
      questionCount: Number
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('MockSession', mockSessionSchema);
