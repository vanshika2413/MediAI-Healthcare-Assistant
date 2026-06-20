const express = require('express');
const { getSystemStats } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/stats', protect, admin, getSystemStats);

module.exports = router;
