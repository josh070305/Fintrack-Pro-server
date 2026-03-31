const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { sendEmail } = require('../utils/sendEmail');

const monthlySummary = async () => {
  try {
    // Get all users with emailNotifications enabled
    const users = await User.find({ emailNotifications: true });

    for (const user of users) {
      // Get transactions for the previous month
      const now = new Date();
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);

      const transactions = await Transaction.find({
        user: user._id,
        date: { $gte: lastMonthStart, $lt: lastMonthEnd },
      });

      const income = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      // Get top spending category
      const categorySpending = await Transaction.aggregate([
        { $match: { user: user._id, type: 'expense', date: { $gte: lastMonthStart, $lt: lastMonthEnd } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 1 }
      ]);

      const topCategory = categorySpending[0]?._id || 'N/A';

      // Create table rows for breakdown
      const breakdown = await Transaction.aggregate([
        { $match: { user: user._id, type: 'expense', date: { $gte: lastMonthStart, $lt: lastMonthEnd } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]);

      let breakdownHTML = breakdown.map(item => `<tr><td style="padding:5px;">${item._id}</td><td style="padding:5px;">$${item.total.toFixed(2)}</td></tr>`).join('');

      // Send email
      const html = `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Your Monthly Financial Summary</h2>
          <p>Hi ${user.name},</p>
          <p>Here's your financial summary for last month:</p>
          <table style="width:100%; border-collapse:collapse; margin:20px 0;">
            <tr style="background-color:#f0f0f0;">
              <td style="padding:10px; border:1px solid #ddd;"><strong>Total Income</strong></td>
              <td style="padding:10px; border:1px solid #ddd;"><strong>$${income.toFixed(2)}</strong></td>
            </tr>
            <tr>
              <td style="padding:10px; border:1px solid #ddd;"><strong>Total Expenses</strong></td>
              <td style="padding:10px; border:1px solid #ddd;"><strong>$${expenses.toFixed(2)}</strong></td>
            </tr>
            <tr style="background-color:#f0f0f0;">
              <td style="padding:10px; border:1px solid #ddd;"><strong>Net Balance</strong></td>
              <td style="padding:10px; border:1px solid #ddd;"><strong>$${(income - expenses).toFixed(2)}</strong></td>
            </tr>
          </table>
          <h3>Top Spending Category: ${topCategory}</h3>
          <h3>Expense Breakdown:</h3>
          <table style="width:100%; border-collapse:collapse;">
            <tr style="background-color:#6366f1; color:white;">
              <th style="padding:10px; border:1px solid #ddd;">Category</th>
              <th style="padding:10px; border:1px solid #ddd;">Amount</th>
            </tr>
            ${breakdownHTML}
          </table>
          <p style="margin-top:30px;">Keep tracking your finances with FinTrack Pro!</p>
          <p>Best regards,<br>FinTrack Pro Team</p>
        </div>
      `;

      await sendEmail({
        to: user.email,
        subject: 'Your Monthly FinTrack Pro Summary',
        html,
      });

      console.log(`Monthly summary sent to ${user.email}`);
    }

    console.log('Monthly summary emails sent successfully');
  } catch (error) {
    console.error('Error sending monthly summary:', error);
  }
};

module.exports = monthlySummary;