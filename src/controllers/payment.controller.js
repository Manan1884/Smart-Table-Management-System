const paymentService = require('../services/payment/payment.service');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.createOrder = asyncHandler(async (req, res) => {
  const data = await paymentService.createPaymentOrder(req.params.orderId, req.user, req.get('x-table-token'));
  success(res, req.requestId, 'Razorpay payment order created', data, 201);
});
exports.verify = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Payment verified', await paymentService.verify(req.body, req.user, req.get('x-table-token'))));
exports.webhook = asyncHandler(async (req, res) => {
  if (!req.rawBody) throw new AppError('Raw webhook payload was not available', 400, 'INVALID_WEBHOOK_PAYLOAD');
  const result = await paymentService.handleWebhook(req.rawBody, req.get('x-razorpay-signature'));
  success(res, req.requestId, 'Webhook processed', result);
});
exports.getForOrder = asyncHandler(async (req, res) =>
  success(res, req.requestId, 'Order payments', await paymentService.getForOrder(req.params.orderId, req.user, req.get('x-table-token'))));
