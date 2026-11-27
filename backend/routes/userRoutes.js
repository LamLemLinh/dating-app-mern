const express = require('express');
const router = express.Router();
const {
  updateProfile,
  discoverUsers,
  reportUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.put(
  '/profile',
  protect,
  upload.fields([
    { name: 'photos', maxCount: 6 },
    { name: 'photo', maxCount: 1 },
  ]),
  updateProfile
);
router.get('/discover', protect, discoverUsers);
router.post('/report', protect, reportUser);

module.exports = router;
