const analytics = require('../services/analytics/analytics.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.overview = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Dashboard overview', await analytics.overview(req.user.restaurantId)));
exports.liveTables = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Live table states', await analytics.liveTables(req.user.restaurantId)));
