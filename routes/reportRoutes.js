const express = require('express');
const {
  downloadReport,
  getInsights,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/pdf', protect, downloadReport);
router.get('/insights', protect, getInsights);

module.exports = router;