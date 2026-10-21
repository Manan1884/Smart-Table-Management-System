const tableService = require('../services/table/table.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Tables', await tableService.list(req.params.restaurantId, req.query)));
exports.create = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table created', await tableService.create(req.params.restaurantId, req.body, req.user._id), 201));
exports.get = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table status', await tableService.get(req.params.tableId)));
exports.update = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table updated', await tableService.update(req.params.tableId, req.body)));
exports.regenerateQr = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table QR token regenerated', await tableService.regenerateQr(req.table, req.user._id)));
exports.occupancy = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table occupancy updated', await tableService.updateOccupancy(req.table, req.body)));
