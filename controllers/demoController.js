const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

const buildDemoTransactions = (userId) => {
  const now = new Date();

  const createDate = (monthOffset, day) =>
    new Date(now.getFullYear(), now.getMonth() - monthOffset, day, 9, 30, 0, 0);

  return [
    { user: userId, type: 'income', amount: 5200, category: 'Salary', description: 'Monthly salary', date: createDate(5, 2) },
    { user: userId, type: 'expense', amount: 840, category: 'Bills & Utilities', description: 'Apartment rent and utilities', date: createDate(5, 3) },
    { user: userId, type: 'expense', amount: 220, category: 'Food & Dining', description: 'Groceries and pantry restock', date: createDate(5, 8) },
    { user: userId, type: 'expense', amount: 110, category: 'Transportation', description: 'Fuel and metro recharge', date: createDate(5, 12) },

    { user: userId, type: 'income', amount: 5200, category: 'Salary', description: 'Monthly salary', date: createDate(4, 2) },
    { user: userId, type: 'income', amount: 900, category: 'Freelance', description: 'Website redesign milestone', date: createDate(4, 18) },
    { user: userId, type: 'expense', amount: 260, category: 'Food & Dining', description: 'Team lunches and groceries', date: createDate(4, 6) },
    { user: userId, type: 'expense', amount: 140, category: 'Entertainment', description: 'Streaming, movies and games', date: createDate(4, 20) },

    { user: userId, type: 'income', amount: 5200, category: 'Salary', description: 'Monthly salary', date: createDate(3, 2) },
    { user: userId, type: 'expense', amount: 920, category: 'Bills & Utilities', description: 'Rent, electricity and internet', date: createDate(3, 3) },
    { user: userId, type: 'expense', amount: 185, category: 'Shopping', description: 'Office chair and accessories', date: createDate(3, 10) },
    { user: userId, type: 'expense', amount: 130, category: 'Healthcare', description: 'Routine medical checkup', date: createDate(3, 14) },

    { user: userId, type: 'income', amount: 5200, category: 'Salary', description: 'Monthly salary', date: createDate(2, 2) },
    { user: userId, type: 'income', amount: 320, category: 'Investment', description: 'Dividend payout', date: createDate(2, 11) },
    { user: userId, type: 'expense', amount: 240, category: 'Food & Dining', description: 'Weekly groceries', date: createDate(2, 7) },
    { user: userId, type: 'expense', amount: 280, category: 'Travel', description: 'Weekend train and hotel booking', date: createDate(2, 22) },

    { user: userId, type: 'income', amount: 5200, category: 'Salary', description: 'Monthly salary', date: createDate(1, 2) },
    { user: userId, type: 'income', amount: 750, category: 'Freelance', description: 'Mobile app consulting', date: createDate(1, 15) },
    { user: userId, type: 'expense', amount: 250, category: 'Food & Dining', description: 'Dining out and groceries', date: createDate(1, 9) },
    { user: userId, type: 'expense', amount: 145, category: 'Transportation', description: 'Cab rides and fuel', date: createDate(1, 12) },
    { user: userId, type: 'expense', amount: 125, category: 'Education', description: 'Online course subscription', date: createDate(1, 17) },

    { user: userId, type: 'income', amount: 5200, category: 'Salary', description: 'Monthly salary', date: createDate(0, 2) },
    { user: userId, type: 'income', amount: 1100, category: 'Freelance', description: 'Dashboard revamp project', date: createDate(0, 13) },
    { user: userId, type: 'expense', amount: 930, category: 'Bills & Utilities', description: 'Rent, electricity and internet', date: createDate(0, 4) },
    { user: userId, type: 'expense', amount: 310, category: 'Food & Dining', description: 'Groceries, coffee and meals', date: createDate(0, 6) },
    { user: userId, type: 'expense', amount: 170, category: 'Transportation', description: 'Fuel, parking and metro card', date: createDate(0, 11) },
    { user: userId, type: 'expense', amount: 215, category: 'Shopping', description: 'Home supplies and desk lamp', date: createDate(0, 18) },
    { user: userId, type: 'expense', amount: 145, category: 'Entertainment', description: 'Concert tickets and streaming', date: createDate(0, 21) },
  ];
};

const buildDemoBudgets = (userId) => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  return [
    { user: userId, category: 'Food & Dining', limit: 450, month, year },
    { user: userId, category: 'Bills & Utilities', limit: 1000, month, year },
    { user: userId, category: 'Transportation', limit: 220, month, year },
    { user: userId, category: 'Shopping', limit: 250, month, year },
    { user: userId, category: 'Entertainment', limit: 180, month, year },
  ];
};

const seedDemoData = async (req, res, next) => {
  try {
    await Transaction.deleteMany({ user: req.user._id });
    await Budget.deleteMany({ user: req.user._id });

    const transactions = await Transaction.insertMany(buildDemoTransactions(req.user._id));
    const budgets = await Budget.insertMany(buildDemoBudgets(req.user._id));

    res.status(201).json({
      success: true,
      message: 'Demo workspace loaded successfully',
      transactionCount: transactions.length,
      budgetCount: budgets.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { seedDemoData };
