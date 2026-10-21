const menuService = require('../services/menu/menu.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.get = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Restaurant menu', await menuService.getMenu(req.params.restaurantId)));
exports.createCategory = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Menu category created', await menuService.createCategory(req.user.restaurantId, req.body), 201));
exports.createItem = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Menu item created', await menuService.createItem(req.user.restaurantId, req.body), 201));
exports.updateItem = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Menu item updated', await menuService.updateItem(req.user.restaurantId, req.params.itemId, req.body)));
