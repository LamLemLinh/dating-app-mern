const mongoose = require('mongoose');
const Swipe = require('../models/Swipe');
const Match = require('../models/Match');
const User = require('../models/User');

// @desc    Swipe on a user (like, pass, superlike) & auto-match on mutual like
// @route   POST /api/swipes
// @access  Private
const createSwipe = async (req, res, next) => {
  try {
    const targetUserId = req.body.toUser || req.body.toUserId;
    const { action } = req.body;

    if (!targetUserId || !action) {
      res.status(400);
      return next(new Error('Please provide toUser and action'));
    }

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      res.status(400);
      return next(new Error('Invalid toUser ID'));
    }

    if (!['like', 'pass', 'superlike'].includes(action)) {
      res.status(400);
      return next(new Error('Action must be like, pass, or superlike'));
    }

    if (
      action === 'superlike' &&
      !['premium', 'admin'].includes(req.user.role)
    ) {
      res.status(403);
      return next(new Error('Super Like is a VIP feature. Please upgrade to Premium.'));
    }

    if (targetUserId.toString() === req.user._id.toString()) {
      res.status(400);
      return next(new Error('You cannot swipe on yourself'));
    }

    const targetObjectId = new mongoose.Types.ObjectId(targetUserId);

    const targetUser = await User.findOne({ _id: targetObjectId, isActive: true });
    if (!targetUser) {
      res.status(404);
      return next(new Error('Target user not found or inactive'));
    }

    const existingSwipe = await Swipe.findOne({
      fromUser: req.user._id,
      toUser: targetObjectId,
    });

    if (existingSwipe) {
      res.status(400);
      return next(new Error('You have already swiped on this user'));
    }

    const swipe = await Swipe.create({
      fromUser: req.user._id,
      toUser: targetObjectId,
      action,
    });

    let isMatch = false;
    let match = null;

    if (action === 'like' || action === 'superlike') {
      const reciprocalSwipe = await Swipe.findOne({
        fromUser: targetObjectId,
        toUser: req.user._id,
        action: { $in: ['like', 'superlike'] },
      });

      if (reciprocalSwipe) {
        isMatch = true;
        match = await Match.findOne({
          users: { $all: [req.user._id, targetObjectId] },
        }).populate('users', 'name age gender city photos bio role interests isBot');

        if (!match) {
          const createdMatch = await Match.create({
            users: [req.user._id, targetObjectId],
          });
          match = await Match.findById(createdMatch._id).populate(
            'users',
            'name age gender city photos bio role interests isBot'
          );
        }
      }
    }

    res.status(201).json({
      swipe,
      isMatch,
      match,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get list of users who liked or superliked the current user
// @route   GET /api/swipes/who-liked-me
// @access  Private (premium, admin)
const getWhoLikedMe = async (req, res, next) => {
  try {
    const mySwipes = await Swipe.find({ fromUser: req.user._id }).select('toUser');
    const mySwipedIds = mySwipes.map((s) => s.toUser);

    const incomingSwipes = await Swipe.find({
      toUser: req.user._id,
      action: { $in: ['like', 'superlike'] },
      fromUser: { $nin: mySwipedIds },
    })
      .populate({
        path: 'fromUser',
        match: { isActive: true },
        select: '-password',
      })
      .sort({ createdAt: -1 });

    const validIncoming = incomingSwipes.filter((swipe) => swipe.fromUser !== null);

    res.json(validIncoming);
  } catch (error) {
    next(error);
  }
};

// @desc    Rewind (delete) the most recent 'pass' swipe
// @route   DELETE /api/swipes/rewind
// @access  Private (premium, admin)
const rewindLastPass = async (req, res, next) => {
  try {
    const lastPass = await Swipe.findOneAndDelete(
      {
        fromUser: req.user._id,
        action: 'pass',
      },
      {
        sort: { createdAt: -1 },
      }
    ).populate('toUser', '-password');

    if (!lastPass) {
      res.status(404);
      return next(new Error('No recent pass swipe found to rewind'));
    }

    res.json({
      message: 'Rewind successful',
      rewoundSwipe: lastPass,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSwipe,
  getWhoLikedMe,
  rewindLastPass,
};
