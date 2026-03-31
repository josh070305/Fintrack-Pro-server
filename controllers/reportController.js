const Transaction = require('../models/Transaction');
const { generateTransactionPDF } = require('../utils/generatePDF');

// @desc    Download PDF report
// @route   GET /api/reports/pdf
// @access  Private
const downloadReport = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: startDate, $lt: endDate }
    }).sort({ date: -1 });

    if (transactions.length === 0) {
      return res.status(404).json({ success: false, message: 'No transactions found for this period' });
    }

    const buffer = await generateTransactionPDF(transactions, req.user, parseInt(month), parseInt(year));

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=FinTrack-Report-${month}-${year}.pdf`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

// @desc    Get insights
// @route   GET /api/reports/insights
// @access  Private
const getInsights = async (req, res, next) => {
  try {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);

    // Top spending category this month
    const topCategory = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: currentMonthStart, $lt: currentMonthEnd } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 1 }
    ]);

    // Biggest single transaction
    const biggestTransaction = await Transaction.findOne({
      user: req.user._id,
      type: 'expense',
      date: { $gte: currentMonthStart, $lt: currentMonthEnd }
    }).sort({ amount: -1 });

    // % change vs last month
    const currentMonthTotal = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: currentMonthStart, $lt: currentMonthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const lastMonthTotal = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: lastMonthStart, $lt: lastMonthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const currentTotal = currentMonthTotal[0]?.total || 0;
    const lastTotal = lastMonthTotal[0]?.total || 0;
    const percentChange = lastTotal > 0 ? ((currentTotal - lastTotal) / lastTotal) * 100 : 0;

    // Days until end of month and projected spend
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysPassed = now.getDate();
    const daysLeft = daysInMonth - daysPassed;
    const dailyAverage = daysPassed > 0 ? currentTotal / daysPassed : 0;
    const projectedSpend = currentTotal + (dailyAverage * daysLeft);

    res.json({
      topSpendingCategory: topCategory[0]?._id || null,
      biggestTransaction: biggestTransaction ? { amount: biggestTransaction.amount, description: biggestTransaction.description } : null,
      percentChangeVsLastMonth: percentChange,
      daysUntilEndOfMonth: daysLeft,
      projectedMonthlySpend: projectedSpend
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { downloadReport, getInsights };