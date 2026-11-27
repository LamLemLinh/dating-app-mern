const User = require('../models/User');
const Report = require('../models/Report');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Lock or unlock a user account (isActive)
// @route   PATCH /api/admin/users/:id/status
// @access  Private (admin)
const updateUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      return next(new Error('Admin cannot change their own active status'));
    }

    if (typeof req.body.isActive === 'boolean') {
      user.isActive = req.body.isActive;
    } else {
      user.isActive = !user.isActive;
    }

    const updatedUser = await user.save();

    res.json({
      message: `User account ${updatedUser.isActive ? 'activated' : 'deactivated'} successfully`,
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role between standard and premium
// @route   PATCH /api/admin/users/:id/role
// @access  Private (admin)
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['standard', 'premium'].includes(role)) {
      res.status(400);
      return next(new Error("Role must be either 'standard' or 'premium'"));
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      return next(new Error('Admin cannot change their own role'));
    }

    user.role = role;
    const updatedUser = await user.save();

    res.json({
      message: `User role updated to '${updatedUser.role}' successfully`,
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all violation reports
// @route   GET /api/admin/reports
// @access  Private (admin)
const getAllReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'name email photos')
      .populate('reportedUser', 'name email photos role isActive')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a report as resolved
// @route   PATCH /api/admin/reports/:id
// @access  Private (admin)
const resolveReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.status(404);
      return next(new Error('Report not found'));
    }

    const nextStatus =
      req.body && ['pending', 'resolved'].includes(req.body.status)
        ? req.body.status
        : 'resolved';

    report.status = nextStatus;
    await report.save();

    const populatedReport = await Report.findById(report._id)
      .populate('reporter', 'name email photos')
      .populate('reportedUser', 'name email photos role isActive');

    res.json({
      message: `Report status updated to '${populatedReport.status}'`,
      report: populatedReport,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  getAllReports,
  resolveReport,
};
