const express = require('express');
const router = express.Router();
const {
  createSwipe,
  getWhoLikedMe,
  rewindLastPass,
} = require('../controllers/swipeController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', protect, createSwipe);
router.get('/who-liked-me', protect, authorizeRoles('premium', 'admin'), getWhoLikedMe);
router.delete('/rewind', protect, authorizeRoles('premium', 'admin'), rewindLastPass);

module.exports = router;
