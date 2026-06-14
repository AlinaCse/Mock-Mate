const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true
    },
    topic: {
      type: String,
      enum: ['Arrays', 'Strings', 'LinkedList', 'Trees', 'Graphs', 'DP', 'OS', 'DBMS', 'Networks', 'SystemDesign', 'OOP', 'Other'],
      required: true
    },
    companies: [
      {
        type: String,
        trim: true
      }
    ],
    type: {
      type: String,
      enum: ['Coding', 'Theory', 'MCQ'],
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

questionSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Question', questionSchema);
