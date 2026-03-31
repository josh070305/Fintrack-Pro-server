const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const { autoCategory } = require('../utils/categorize');
const { sendEmail } = require('../utils/sendEmail');

// @desc    Get transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, search, page = 1, limit = 20 } = req.query;
    const currentPage = parseInt(page, 10);
    const pageSize = parseInt(limit, 10);

    const filter = { user: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (search) {
      filter.description = { $regex: search, $options: 'i' };
    }
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter)
      .sort({ date: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);
    const total = await Transaction.countDocuments(filter);

    res.json({
      transactions,
      totalPages: Math.ceil(total / pageSize),
      currentPage,
      totalCount: total
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
const getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, date, tags } = req.body;

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    let finalCategory = category;
    if (!finalCategory && description) {
      finalCategory = autoCategory(description);
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      amount,
      category: finalCategory,
      description,
      date: date ? new Date(date) : new Date(),
      tags
    });

    // Check budget if expense
    if (type === 'expense' && req.user.emailNotifications) {
      const transDate = new Date(transaction.date);
      const month = transDate.getMonth() + 1;
      const year = transDate.getFullYear();
      const budget = await Budget.findOne({ user: req.user._id, category: finalCategory, month, year });
      if (budget) {
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 1);
        const result = await Transaction.aggregate([
          { $match: { user: req.user._id, category: finalCategory, type: 'expense', date: { $gte: startOfMonth, $lt: endOfMonth } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalSpent = result[0]?.total || 0;
        if (totalSpent > budget.limit) {
          const html = `
            <h2>Budget Alert</h2>
            <p>You have exceeded your budget for ${finalCategory} this month.</p>
            <p>Limit: ${budget.limit}</p>
            <p>Spent: ${totalSpent}</p>
          `;
          await sendEmail({ to: req.user.email, subject: 'Budget Exceeded Alert', html });
        }
      }
    }

    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Get transaction stats
// @route   GET /api/transactions/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const summary = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: startOfMonth, $lt: endOfMonth } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } }
    ]);

    const totalIncome = summary.find(s => s._id === 'income')?.total || 0;
    const totalExpense = summary.find(s => s._id === 'expense')?.total || 0;
    const netBalance = totalIncome - totalExpense;

    const byCategory = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: startOfMonth, $lt: endOfMonth } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } }
    ]);

    const recentTransactions = await Transaction.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(6);

    const categorySpending = byCategory
      .map((item) => ({ category: item._id, amount: item.total }))
      .sort((a, b) => b.amount - a.amount);

    const topCategory = categorySpending[0] || null;

    const trend = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const monthSummary = await Transaction.aggregate([
        { $match: { user: req.user._id, date: { $gte: start, $lt: end } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]);
      const income = monthSummary.find(s => s._id === 'income')?.total || 0;
      const expense = monthSummary.find(s => s._id === 'expense')?.total || 0;
      trend.push({ month: date.toISOString().slice(0, 7), income, expense });
    }

    res.json({
      summary: { totalIncome, totalExpense, netBalance },
      byCategory: categorySpending,
      trend,
      recentTransactions,
      topCategory,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTransactions, getTransaction, createTransaction, updateTransaction, deleteTransaction, getStats };
