const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name', 'Name is required').isLength({ min: 2 }),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  ],
  register
);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put(
  '/profile',
  protect,
  [
    body('name').optional().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('currency').optional().isIn(['USD', 'EUR', 'GBP', 'INR']).withMessage('Currency is invalid'),
    body('monthlyIncomeGoal').optional().isFloat({ min: 0 }).withMessage('Monthly income goal must be 0 or greater'),
    body('emailNotifications').optional().isBoolean().withMessage('Email notifications must be true or false'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  updateProfile
);

module.exports = router;
