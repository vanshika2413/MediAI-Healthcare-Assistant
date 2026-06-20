const express = require('express');
const { getMedicineInfo } = require('../controllers/medicineController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/info', protect, getMedicineInfo);

module.exports = router;
