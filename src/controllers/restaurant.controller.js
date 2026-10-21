const restaurantService = require('../services/restaurant/restaurant.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.get = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Restaurant details', await restaurantService.get(req.params.restaurantId)));
exports.update = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Restaurant updated', await restaurantService.update(req.params.restaurantId, req.body)));
