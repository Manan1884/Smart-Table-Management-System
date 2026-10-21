const waiterService = require('../services/waiter/waiter.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Waiters', await waiterService.list(req.params.restaurantId)));
exports.create = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Waiter created', await waiterService.create(req.user.restaurantId, req.body), 201));
exports.assign = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Waiter assigned to table', await waiterService.assign(req.user.restaurantId, req.params.waiterId, req.body.tableId, req.user._id)));
exports.requests = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Waiter service requests', await waiterService.requests(req.user.restaurantId, req.params.waiterId, req.user)));
