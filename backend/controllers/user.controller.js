const bcrypt = require('bcryptjs');
const userModel = require('../models/user.model');
const asyncHandler = require('../middlewares/asyncHandler');
const { sanitizeUser } = require('../utils/formatters');

/**
 * @route   GET /api/users/profile
 * @desc    Get authenticated user's full profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await userModel.getUserById({ userId: req.user.id });

  if (!user || user.status_flag === 0) {
    return res.status(404).json({
      success: false,
      message: 'User profile not found.',
      code: 'USER_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(user)
    }
  });
});

/**
 * @route   GET /api/users/:id
 * @desc    Get public profile of any user by ID
 * @access  Public
 */
const getUserPublicProfile = asyncHandler(async (req, res) => {
  const targetId = Number(req.params.id);
  if (!targetId || isNaN(targetId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID.',
      code: 'INVALID_ID'
    });
  }

  const user = await userModel.getUserById({ userId: targetId });

  if (!user || user.status_flag === 0) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
      code: 'USER_NOT_FOUND'
    });
  }

  // Public profile only returns non-sensitive fields
  const publicProfile = {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    avatar_url: user.avatar_url,
    about: user.about,
    city: user.city,
    state: user.state,
    country: user.country,
    is_host: user.is_host,
    is_superhost: user.is_superhost,
    is_verified: user.is_verified,
    response_rate: user.response_rate,
    response_time: user.response_time,
    created_at: user.created_at
  };

  res.status(200).json({
    success: true,
    data: {
      user: publicProfile
    }
  });
});

/**
 * @route   PUT /api/users/profile
 * @desc    Update personal information
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const {
    first_name,
    last_name,
    phone,
    date_of_birth,
    gender,
    about,
    address,
    city,
    state,
    country
  } = req.body;

  // Check phone conflict if phone is changing
  if (phone) {
    const existingPhone = await userModel.getUserByPhone({ phone });
    if (existingPhone && existingPhone.id !== req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'This phone number is already registered by another account.',
        code: 'PHONE_IN_USE'
      });
    }
  }

  const updatedUser = await userModel.updateProfile({
    userId: req.user.id,
    firstName: first_name,
    lastName: last_name,
    phone,
    dateOfBirth: date_of_birth,
    gender,
    about,
    address,
    city,
    state,
    country,
    updatedBy: req.user.id
  });

  res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(updatedUser)
    }
  });
});

/**
 * @route   PUT /api/users/password
 * @desc    Change password
 * @access  Private
 */
const updatePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;

  const user = await userModel.getUserById({ userId: req.user.id });
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
      code: 'USER_NOT_FOUND'
    });
  }

  const isMatch = await bcrypt.compare(current_password, user.password_hash);
  if (!isMatch) {
    return res.status(400).json({
      success: false,
      message: 'Current password does not match.',
      code: 'INVALID_CURRENT_PASSWORD'
    });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(new_password, salt);

  const success = await userModel.updatePassword({
    userId: req.user.id,
    passwordHash,
    updatedBy: req.user.id
  });

  if (!success) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update password.',
      code: 'PASSWORD_UPDATE_FAILED'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      message: 'Password updated successfully.'
    }
  });
});

/**
 * @route   PUT /api/users/avatar
 * @desc    Update profile photo URL
 * @access  Private
 */
const updateAvatar = asyncHandler(async (req, res) => {
  const { avatar_url } = req.body;

  if (!avatar_url) {
    return res.status(400).json({
      success: false,
      message: 'avatar_url is required.',
      code: 'AVATAR_REQUIRED'
    });
  }

  const updatedUser = await userModel.updateAvatar({
    userId: req.user.id,
    avatarUrl: avatar_url,
    updatedBy: req.user.id
  });

  res.status(200).json({
    success: true,
    data: {
      user: updatedUser
    }
  });
});

/**
 * @route   POST /api/users/become-host
 * @desc    Set user as a host
 * @access  Private
 */
const becomeHost = asyncHandler(async (req, res) => {
  const updatedUser = await userModel.setUserHost({
    userId: req.user.id,
    updatedBy: req.user.id
  });

  res.status(200).json({
    success: true,
    data: {
      user: updatedUser,
      message: 'Congratulations! You are now an Airbnb host.'
    }
  });
});

/**
 * @route   DELETE /api/users/account
 * @desc    Soft delete user account
 * @access  Private
 */
const deleteAccount = asyncHandler(async (req, res) => {
  const success = await userModel.softDeleteUser({
    userId: req.user.id,
    updatedBy: req.user.id
  });

  if (!success) {
    return res.status(500).json({
      success: false,
      message: 'Failed to deactivate account.',
      code: 'DEACTIVATE_FAILED'
    });
  }

  // Clear auth cookie
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'Account has been deactivated successfully.'
    }
  });
});

module.exports = {
  getProfile,
  getUserPublicProfile,
  updateProfile,
  updatePassword,
  updateAvatar,
  becomeHost,
  deleteAccount
};
