const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

module.exports = asyncHandler(async (req, res, next) => {
  const header = req.get('authorization');
  if (!header || !header.startsWith('Bearer ')) throw new AppError('Bearer access token is required', 401, 'AUTHENTICATION_REQUIRED');
  let payload;
  try {
    payload = jwt.verify(header.slice(7), env.accessSecret);
  } catch {
    throw new AppError('Access token is invalid or expired', 401, 'INVALID_ACCESS_TOKEN');
  }
  if (payload.type !== 'access') throw new AppError('Access token is invalid', 401, 'INVALID_ACCESS_TOKEN');
  const user = await User.findById(payload.sub).select('-passwordHash');
  if (!user || !user.isActive || user.tokenVersion !== payload.version) {
    throw new AppError('Account is inactive or session has expired', 401, 'SESSION_EXPIRED');
  }
  req.user = user;
  next();
});
