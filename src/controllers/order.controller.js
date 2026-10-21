const orderService = require('../services/orders/order.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.getCart = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Table cart', await orderService.getCart(req.table)));
exports.addCartItem = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Cart item added', await orderService.addCartItem(req.table, req.body, req.user), 201));
exports.submit = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Order submitted', await orderService.submitOrder(req.table, req.body, req.user), 201));
exports.get = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.orderId);
  if (req.user) {
    if (req.user.role !== 'admin' && String(req.user.restaurantId) !== String(order.restaurantId)) {
      throw new AppError('This order belongs to another restaurant', 403, 'RESTAURANT_ACCESS_DENIED');
    }
  } else {
    const token = req.get('x-table-token');
    if (!token) throw new AppError('A valid table QR token is required', 401, 'TABLE_ACCESS_REQUIRED');
    const Table = require('../models/Table');
    const { hashToken } = require('../utils/ids');
    const table = await Table.findOne({ _id: order.tableId, qrTokenHash: hashToken(token) });
    if (!table) throw new AppError('A valid table QR token is required', 401, 'TABLE_ACCESS_REQUIRED');
  }
  success(res, req.requestId, 'Order details', order);
});
exports.updateStatus = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Order status updated', await orderService.updateStatus(req.params.orderId, req.user.restaurantId, req.body.status)));
