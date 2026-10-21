const requestService = require('../services/serviceRequests/serviceRequest.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Service request created', await requestService.create(req.table, req.body), 201));
exports.list = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Service requests', await requestService.list(req.user.restaurantId, req.query, req.user)));
exports.acknowledge = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Service request acknowledged', await requestService.changeStatus(req.user.restaurantId, req.params.requestId, 'acknowledge', req.user)));
exports.complete = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Service request completed', await requestService.changeStatus(req.user.restaurantId, req.params.requestId, 'complete', req.user)));
