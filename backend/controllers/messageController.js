const mongoose = require('mongoose');
const Match = require('../models/Match');
const Message = require('../models/Message');

const verifyMatchParticipant = async (matchId, userId, res) => {
  if (!mongoose.Types.ObjectId.isValid(matchId)) {
    res.status(400);
    throw new Error('Invalid match ID');
  }

  const match = await Match.findById(matchId);
  if (!match) {
    res.status(404);
    throw new Error('Match not found');
  }

  const isParticipant = match.users.some(
    (id) => id.toString() === userId.toString()
  );

  if (!isParticipant) {
    res.status(403);
    throw new Error('Access denied. You are not part of this match.');
  }

  return match;
};

// @desc    Get message history for a match
// @route   GET /api/messages/:matchId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    await verifyMatchParticipant(matchId, req.user._id, res);

    const messages = await Message.find({ matchId })
      .populate('sender', 'name photos')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

// @desc    Send a new message in a match
// @route   POST /api/messages/:matchId
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const { content } = req.body;

    await verifyMatchParticipant(matchId, req.user._id, res);

    if (!content || !String(content).trim()) {
      res.status(400);
      return next(new Error('Message content cannot be empty'));
    }

    const message = await Message.create({
      matchId,
      sender: req.user._id,
      content: String(content).trim(),
    });

    const populatedMessage = await Message.findById(message._id).populate(
      'sender',
      'name photos'
    );

    res.status(201).json(populatedMessage);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
