const express = require('express');
const {
  generateQuestions,
  evaluateAnswer,
  generateSummary,
  chat,
  getResumeTips
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All AI routes require auth

router.post('/generate-questions', generateQuestions);
router.post('/evaluate-answer', evaluateAnswer);
router.post('/session-summary', generateSummary);
router.post('/chat', chat);
router.post('/resume-tips', getResumeTips);

module.exports = router;
