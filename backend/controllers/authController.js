const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, age, gender, bio, interests, city } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Please provide name, email, and password'));
    }

    if (password.length < 6) {
      res.status(400);
      return next(new Error('Password must be at least 6 characters'));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      res.status(400);
      return next(new Error('Email is already registered'));
    }

    // Allow choosing standard or premium during demo registration; never allow self-assigning admin
    const assignedRole = ['standard', 'premium'].includes(role) ? role : 'standard';

    let parsedInterests = [];
    if (Array.isArray(interests)) {
      parsedInterests = interests.map((item) => String(item).trim()).filter(Boolean);
    } else if (typeof interests === 'string' && interests.trim()) {
      parsedInterests = interests
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
      age,
      gender,
      bio: bio || '',
      interests: parsedInterests,
      city: city || '',
    });

    res.status(201).json({
      ...user.toJSON(),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      return next(new Error('Please provide email and password'));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    if (user.isActive !== true) {
      res.status(403);
      return next(new Error('Account has been deactivated. Please contact support.'));
    }

    res.json({
      ...user.toJSON(),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
