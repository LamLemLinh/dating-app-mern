const Match = require('../models/Match');
const Message = require('../models/Message');

// @desc    Get all matches for the current user with partner info
// @route   GET /api/matches
// @access  Private
const getMatches = async (req, res, next) => {
  try {
    const matches = await Match.find({ users: req.user._id })
      .populate('users', '-password')
      .sort({ matchedAt: -1 });

    const matchesWithDetails = await Promise.all(
      matches.map(async (match) => {
        const otherUser = match.users.find(
          (user) => user._id.toString() !== req.user._id.toString()
        );

        const lastMessage = await Message.findOne({ matchId: match._id })
          .sort({ createdAt: -1 })
          .populate('sender', 'name photos');

        return {
          _id: match._id,
          users: match.users,
          otherUser: otherUser || null,
          matchedAt: match.matchedAt,
          lastMessage: lastMessage || null,
        };
      })
    );

    res.json(matchesWithDetails);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatches,
};
