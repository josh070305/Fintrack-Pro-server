const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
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
  description: {
    type: String,
    trim: true,
    maxlength: 200,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for better query performance
transactionSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);