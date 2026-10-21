const tableService = require('../services/table/table.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.update = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table occupancy updated', await tableService.updateOccupancy(req.table, req.body)));
