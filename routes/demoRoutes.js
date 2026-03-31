const express = require('express');
const { seedDemoData } = require('../controllers/demoController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/seed', protect, seedDemoData);

module.exports = router;
