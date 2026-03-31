const User = require('../models/User');
const { sendEmail } = require('../utils/sendEmail');
const { validationResult } = require('express-validator');

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  currency: user.currency,
  monthlyIncomeGoal: user.monthlyIncomeGoal,
  emailNotifications: user.emailNotifications,
  createdAt: user.createdAt,
});

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    }

    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    // Create user
    const user = await User.create({ name, email, password });

    // Send welcome email
    const html = `
      <h1>Welcome to FinTrack Pro, ${name}!</h1>
      <p>Thank you for joining our personal finance dashboard. Start tracking your expenses and achieving your financial goals today!</p>
      <p>Best regards,<br>FinTrack Pro Team</p>
    `;
    await sendEmail({ to: email, subject: 'Welcome to FinTrack Pro', html });

    const token = User.generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = User.generateToken(user._id);

    res.json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    res.json(serializeUser(req.user));
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    }

    const { name, currency, monthlyIncomeGoal, emailNotifications, password } = req.body;

    const userQuery = User.findById(req.user._id);
    if (password) {
      userQuery.select('+password');
    }

    const user = await userQuery;
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (name !== undefined) user.name = name;
    if (currency !== undefined) user.currency = currency;
    if (monthlyIncomeGoal !== undefined) user.monthlyIncomeGoal = monthlyIncomeGoal;
    if (emailNotifications !== undefined) user.emailNotifications = emailNotifications;
    if (password) user.password = password;

    await user.save();

    res.json(serializeUser(user));
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile };
