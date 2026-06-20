const express = require('express');
const { analyzeReport, getReportHistory } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const router = express.Router();

router.post('/analyze', protect, upload.single('file'), analyzeReport);
router.get('/history', protect, getReportHistory);

module.exports = router;
