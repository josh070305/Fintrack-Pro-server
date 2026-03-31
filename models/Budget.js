const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Food & Dining', 'Shopping', 'Transportation', 'Entertainment',
      'Bills & Utilities', 'Healthcare', 'Education', 'Travel',
      'Salary', 'Freelance', 'Investment', 'Gift', 'Other'
    ],
  },
  limit: {
    type: Number,
    required: true,
    min: 1,
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12,
  },
  year: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound unique index
budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);