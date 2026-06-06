const express = require('express');
const {
  createSession,
  getSessions,
  getSession,
  updateSession,
  deleteSession,
  getStats
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All interview routes require auth

router.get('/stats/overview', getStats);
router.route('/').get(getSessions).post(createSession);
router.route('/:id').get(getSession).put(updateSession).delete(deleteSession);

module.exports = router;
