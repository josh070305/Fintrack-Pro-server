const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createUnauthorizedError = (message) => {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
};

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return next(createUnauthorizedError('Not authorized, user not found'));
      }

      next();
    } catch (error) {
      console.error(error);
      return next(createUnauthorizedError('Not authorized, token failed'));
    }
  }

  if (!token) {
    return next(createUnauthorizedError('Not authorized, no token'));
  }
};

module.exports = { protect };
