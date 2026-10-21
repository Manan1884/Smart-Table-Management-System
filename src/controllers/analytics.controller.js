const analytics = require('../services/analytics/analytics.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.responseTimes = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Service response-time analytics', await analytics.responseTimes(req.user.restaurantId, req.query)));
exports.occupancy = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Occupancy analytics', await analytics.occupancy(req.user.restaurantId, req.query)));
exports.orders = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Order analytics', await analytics.orders(req.user.restaurantId, req.query)));
exports.peakHours = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Peak order hours', await analytics.peakHours(req.user.restaurantId, req.query)));
