const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userModel = require('../models/user.model');
const asyncHandler = require('../middlewares/asyncHandler');
const { sanitizeUser } = require('../utils/formatters');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN
    }
  );
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user);

  const cookieOptions = {
    expires: new Date(Date.now() + env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax'
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      data: {
        token,
        user: sanitizeUser(user)
      }
    });
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const {
    first_name,
    last_name,
    email,
    password,
    phone,
    date_of_birth,
    gender,
    role
  } = req.body;

  // Check if email already registered
  const existingEmail = await userModel.getUserByEmail({ email });
  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: 'A user with this email address already exists.',
      code: 'EMAIL_ALREADY_EXISTS'
    });
  }

  // Check if phone already registered (if provided)
  if (phone) {
    const existingPhone = await userModel.getUserByPhone({ phone });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: 'A user with this phone number already exists.',
        code: 'PHONE_ALREADY_EXISTS'
      });
    }
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Call model (invoking stored procedure sp_user_create)
  const newUser = await userModel.createUser({
    firstName: first_name,
    lastName: last_name,
    email,
    phone: phone || null,
    passwordHash,
    avatarUrl: null,
    dateOfBirth: date_of_birth || null,
    gender: gender || null,
    role: role === 'admin' ? 'guest' : role || 'guest', // Prevent self-assigning admin on public register
    createdBy: null
  });

  if (!newUser) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create user account.',
      code: 'USER_CREATION_FAILED'
    });
  }

  sendTokenResponse(newUser, 201, res);
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user with email or phone + password
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, phone, password } = req.body;

  let user = null;
  if (email) {
    user = await userModel.getUserByEmail({ email });
  } else if (phone) {
    user = await userModel.getUserByPhone({ phone });
  }

  if (!user || user.status_flag === 0) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials or inactive account.',
      code: 'INVALID_CREDENTIALS'
    });
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials.',
      code: 'INVALID_CREDENTIALS'
    });
  }

  sendTokenResponse(user, 200, res);
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user & clear cookie
 * @access  Public
 */
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'User logged out successfully.'
    }
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get currently logged in user profile
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await userModel.getUserById({ userId: req.user.id });

  if (!user || user.status_flag === 0) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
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

module.exports = {
  register,
  login,
  logout,
  getMe
};
