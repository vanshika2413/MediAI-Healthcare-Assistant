const express = require('express');
const { analyzeSymptoms, getSymptomHistory } = require('../controllers/symptomController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/check', protect, analyzeSymptoms);
router.get('/history', protect, getSymptomHistory);

module.exports = router;
