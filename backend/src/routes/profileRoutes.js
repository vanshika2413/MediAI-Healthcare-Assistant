const express = require('express');
const { getHealthProfile, updateHealthProfile, getPersonalizedAdvisorPlan } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, getHealthProfile)
  .put(protect, updateHealthProfile);

router.get('/advisor', protect, getPersonalizedAdvisorPlan);

module.exports = router;
