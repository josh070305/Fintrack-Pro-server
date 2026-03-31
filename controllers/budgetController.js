const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// @desc    Get budgets
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const filter = { user: req.user._id };

    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    const budgets = await Budget.find(filter);

    const budgetsWithSpent = await Promise.all(budgets.map(async (budget) => {
      const startOfMonth = new Date(budget.year, budget.month - 1, 1);
      const endOfMonth = new Date(budget.year, budget.month, 1);
      const result = await Transaction.aggregate([
        { $match: { user: req.user._id, category: budget.category, type: 'expense', date: { $gte: startOfMonth, $lt: endOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      const spent = result[0]?.total || 0;
      const remaining = budget.limit - spent;
      const percentUsed = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
      return { ...budget.toObject(), spent, remaining, percentUsed };
    }));

    res.json(budgetsWithSpent);
  } catch (error) {
    next(error);
  }
};

// @desc    Create budget
// @route   POST /api/budgets
// @access  Private
const createBudget = async (req, res, next) => {
  try {
    const { category, limit, month, year } = req.body;

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month, year },
      { limit },
      { upsert: true, new: true }
    );

    res.status(201).json(budget);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudgets, createBudget, deleteBudget };