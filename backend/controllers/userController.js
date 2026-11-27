const mongoose = require('mongoose');
const User = require('../models/User');
const Swipe = require('../models/Swipe');
const Report = require('../models/Report');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Update current user's profile and upload photos
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    const { name, age, gender, bio, city, interests, photos, replacePhotos } = req.body;

    if (name !== undefined) user.name = String(name).trim();
    if (age !== undefined && age !== '') user.age = Number(age);
    if (gender !== undefined && gender !== '') user.gender = gender;
    if (bio !== undefined) user.bio = String(bio);
    if (city !== undefined) user.city = String(city).trim();

    if (interests !== undefined) {
      if (Array.isArray(interests)) {
        user.interests = interests.map((item) => String(item).trim()).filter(Boolean);
      } else if (typeof interests === 'string') {
        try {
          const parsed = JSON.parse(interests);
          if (Array.isArray(parsed)) {
            user.interests = parsed.map((item) => String(item).trim()).filter(Boolean);
          } else {
            user.interests = interests
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean);
          }
        } catch {
          user.interests = interests
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
        }
      }
    }

    // Handle existing photos list if client sends it (e.g., after deleting a photo)
    if (photos !== undefined) {
      if (Array.isArray(photos)) {
        user.photos = photos.map((p) => String(p).trim()).filter(Boolean);
      } else if (typeof photos === 'string') {
        try {
          const parsed = JSON.parse(photos);
          if (Array.isArray(parsed)) {
            user.photos = parsed.map((p) => String(p).trim()).filter(Boolean);
          }
        } catch {
          if (photos.trim()) {
            user.photos = [photos.trim()];
          }
        }
      }
    }

    // Handle newly uploaded photo files via multer
    const uploadedFiles = [];
    if (req.file) {
      uploadedFiles.push(req.file);
    }
    if (req.files) {
      if (Array.isArray(req.files)) {
        uploadedFiles.push(...req.files);
      } else {
        if (Array.isArray(req.files.photos)) {
          uploadedFiles.push(...req.files.photos);
        }
        if (Array.isArray(req.files.photo)) {
          uploadedFiles.push(...req.files.photo);
        }
      }
    }

    if (uploadedFiles.length > 0) {
      const uploadedPaths = uploadedFiles.map((file) => `/uploads/${file.filename}`);
      if (replacePhotos === 'true' || replacePhotos === true) {
        user.photos = uploadedPaths;
      } else {
        user.photos = [...user.photos, ...uploadedPaths];
      }
    }

    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// @desc    Discover active users not yet swiped by current user
// @route   GET /api/users/discover
// @access  Private
const discoverUsers = async (req, res, next) => {
  try {
    const { gender, minAge, maxAge, city, interest } = req.query;

    const swipes = await Swipe.find({ fromUser: req.user._id }).select('toUser');
    const swipedUserIds = swipes.map((swipe) => swipe.toUser);

    const filter = {
      _id: { $nin: [req.user._id, ...swipedUserIds] },
      isActive: true,
      role: { $ne: 'admin' },
    };

    if (gender && ['male', 'female', 'other'].includes(gender)) {
      filter.gender = gender;
    }

    if (minAge !== undefined || maxAge !== undefined) {
      const ageFilter = {};
      if (minAge !== undefined && minAge !== '' && !Number.isNaN(Number(minAge))) {
        ageFilter.$gte = Number(minAge);
      }
      if (maxAge !== undefined && maxAge !== '' && !Number.isNaN(Number(maxAge))) {
        ageFilter.$lte = Number(maxAge);
      }
      if (Object.keys(ageFilter).length > 0) {
        filter.age = ageFilter;
      }
    }

    // Premium / Admin advanced filters: city & interest
    const isPremiumOrAdmin =
      req.user.role === 'premium' || req.user.role === 'admin';

    if (isPremiumOrAdmin) {
      if (city && String(city).trim()) {
        filter.city = {
          $regex: escapeRegex(String(city).trim()),
          $options: 'i',
        };
      }

      if (interest && String(interest).trim()) {
        const interestTerms = String(interest)
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);

        if (interestTerms.length > 0) {
          filter.interests = {
            $in: interestTerms.map((term) => new RegExp(escapeRegex(term), 'i')),
          };
        }
      }
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Report a user for violation
// @route   POST /api/users/report
// @access  Private
const reportUser = async (req, res, next) => {
  try {
    const targetUserId = req.body.reportedUser || req.body.reportedUserId;
    const { reason } = req.body;

    if (!targetUserId || !reason || !String(reason).trim()) {
      res.status(400);
      return next(new Error('Please provide reportedUser and reason'));
    }

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      res.status(400);
      return next(new Error('Invalid reportedUser ID'));
    }

    if (targetUserId.toString() === req.user._id.toString()) {
      res.status(400);
      return next(new Error('You cannot report yourself'));
    }

    const reportedUserExists = await User.findById(targetUserId);
    if (!reportedUserExists) {
      res.status(404);
      return next(new Error('Reported user not found'));
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedUser: targetUserId,
      reason: String(reason).trim(),
      status: 'pending',
    });

    const populatedReport = await Report.findById(report._id)
      .populate('reporter', 'name email photos')
      .populate('reportedUser', 'name email photos');

    res.status(201).json(populatedReport);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateProfile,
  discoverUsers,
  reportUser,
};
