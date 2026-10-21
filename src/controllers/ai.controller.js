const aiService = require('../services/ai/ai.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.ask = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'AI analysis', await aiService.ask(req.user.restaurantId, req.body.question)));
exports.insights = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Saved AI insights', await aiService.listInsights(req.user.restaurantId)));
