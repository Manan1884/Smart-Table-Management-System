const deviceService = require('../services/device/device.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Device registered', await deviceService.register(req.user.restaurantId, req.body), 201));
exports.list = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Devices', await deviceService.list(req.user.restaurantId, req.query)));
exports.get = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Device details', await deviceService.get(req.user.restaurantId, req.params.deviceId)));
exports.command = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Device command published', await deviceService.command(req.user.restaurantId, req.params.deviceId, req.body)));
