const jwt = require('jsonwebtoken');
const Table = require('../models/Table');
const User = require('../models/User');
const { env } = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { hashToken } = require('../utils/ids');

module.exports = (param = 'tableId') => asyncHandler(async (req, res, next) => {
  const tableId = req.params[param];
  const table = await Table.findById(tableId).select('+qrTokenHash');
  if (!table) throw new AppError('Table was not found', 404, 'TABLE_NOT_FOUND');

  const authorization = req.get('authorization');
  if (authorization) {
    if (!authorization.startsWith('Bearer ')) throw new AppError('Bearer access token is required', 401, 'INVALID_ACCESS_TOKEN');
    let claims;
    try {
      claims = jwt.verify(authorization.slice(7), env.accessSecret);
    } catch {
      throw new AppError('Access token is invalid or expired', 401, 'INVALID_ACCESS_TOKEN');
    }
    if (claims.type !== 'access') throw new AppError('Access token is invalid', 401, 'INVALID_ACCESS_TOKEN');
    const user = await User.findById(claims.sub).select('-passwordHash');
    if (!user || !user.isActive || user.tokenVersion !== claims.version) {
      throw new AppError('Account is inactive or session has expired', 401, 'SESSION_EXPIRED');
    }
    if (user.role !== 'admin' && String(user.restaurantId) !== String(table.restaurantId)) {
      throw new AppError('This table belongs to another restaurant', 403, 'RESTAURANT_ACCESS_DENIED');
    }
    req.user = user;
  } else if (!req.get('x-table-token') || hashToken(req.get('x-table-token')) !== table.qrTokenHash) {
    throw new AppError('A valid bearer token or table QR token is required', 401, 'TABLE_ACCESS_REQUIRED');
  }
  req.table = table;
  next();
});
