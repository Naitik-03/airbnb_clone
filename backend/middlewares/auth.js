const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userModel = require('../models/user.model');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authentication token missing.',
      code: 'AUTH_TOKEN_MISSING'
    });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await userModel.getUserById({ userId: decoded.id });

    if (!user || user.status_flag === 0) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists or account has been deactivated.',
        code: 'USER_INACTIVE'
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      is_host: user.is_host,
      first_name: user.first_name,
      last_name: user.last_name
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
      code: 'AUTH_TOKEN_INVALID'
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: role '${req.user ? req.user.role : 'anonymous'}' is not authorized to access this resource.`,
        code: 'FORBIDDEN_ROLE'
      });
    }
    next();
  };
};

module.exports = {
  protect,
  authorize
};
