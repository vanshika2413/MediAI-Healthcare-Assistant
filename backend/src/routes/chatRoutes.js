const express = require('express');
const {
  getSessions,
  getSessionMessages,
  startNewSession,
  sendMessageToAI,
  deleteSession
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/sessions')
  .get(protect, getSessions)
  .post(protect, startNewSession);

router.route('/sessions/:id')
  .get(protect, getSessionMessages)
  .post(protect, sendMessageToAI)
  .delete(protect, deleteSession);

module.exports = router;
