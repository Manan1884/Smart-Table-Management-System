const Order = require('../../models/Order');
const Table = require('../../models/Table');
const AppError = require('../../utils/AppError');
const razorpay = require('./razorpay.service');
const { env } = require('../../config/env');
const { hashToken } = require('../../utils/ids');
const paymentRepository = require('../../repositories/payment.repository');
const paymentVerification = require('./paymentVerification.service');
const paymentEvents = require('../../realtime/events/payment.events');
const lifecycleService = require('../table/tableLifecycle.service');

async function getAuthorizedOrder(orderId, user, tableToken) {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order was not found', 404, 'ORDER_NOT_FOUND');
  if (user) {
    if (user.role !== 'admin' && String(user.restaurantId) !== String(order.restaurantId)) {
      throw new AppError('This order belongs to another restaurant', 403, 'RESTAURANT_ACCESS_DENIED');
    }
  } else {
    const table = await Table.exists({ _id: order.tableId, restaurantId: order.restaurantId, qrTokenHash: hashToken(tableToken || '') });
    if (!table) throw new AppError('A valid table QR token is required', 401, 'TABLE_ACCESS_REQUIRED');
  }
  return order;
}

async function createPaymentOrder(orderId, user, tableToken) {
  const order = await getAuthorizedOrder(orderId, user, tableToken);
  if (order.status === 'cancelled') throw new AppError('Cancelled orders cannot be paid', 409, 'ORDER_CANCELLED');
  const amount = Math.round(order.total * 100);
  const providerOrder = await razorpay.createOrder({ amount, receipt: `ord_${order._id}` });
  const payment = await paymentRepository.create({
    restaurantId: order.restaurantId, orderId: order._id, providerOrderId: providerOrder.id, amount, currency: providerOrder.currency
  });
  return {
    paymentId: payment._id,
    razorpayOrderId: providerOrder.id,
    amount: providerOrder.amount,
    currency: providerOrder.currency,
    keyId: env.razorpayKeyId
  };
}

async function verify({ razorpay_order_id, razorpay_payment_id, razorpay_signature }, user, tableToken) {
  if (!paymentVerification.verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, env.razorpayKeySecret)) {
    throw new AppError('Razorpay payment signature is invalid', 400, 'INVALID_PAYMENT_SIGNATURE');
  }
  const payment = await paymentRepository.findByProviderOrderId(razorpay_order_id);
  if (!payment) throw new AppError('Payment order was not found', 404, 'PAYMENT_NOT_FOUND');
  const order = await getAuthorizedOrder(payment.orderId, user, tableToken);
  if (payment.status === 'paid') {
    if (payment.providerPaymentId !== razorpay_payment_id) {
      throw new AppError('This payment order has already been completed with another payment', 409, 'PAYMENT_ALREADY_COMPLETED');
    }
    return payment;
  }
  const table = await Table.findById(order.tableId);
  if (!table) throw new AppError('Order table was not found', 404, 'TABLE_NOT_FOUND');
  lifecycleService.assertTransition(table.status, 'payment_completed');
  const providerPayment = await razorpay.fetchPayment(razorpay_payment_id);
  paymentVerification.assertProviderPaymentMatches(providerPayment, payment, razorpay_order_id);
  payment.providerPaymentId = razorpay_payment_id;
  payment.status = 'paid';
  await paymentRepository.save(payment);
  await lifecycleService.transition(table, 'payment_completed');
  paymentEvents.completed(payment.restaurantId, { orderId: order._id, paymentId: payment._id });
  return payment;
}

async function handleWebhook(rawBody, signature) {
  if (!env.razorpayWebhookSecret) throw new AppError('Razorpay webhook is not configured', 503, 'PAYMENT_WEBHOOK_UNAVAILABLE');
  if (!paymentVerification.verifyWebhookSignature(rawBody, signature, env.razorpayWebhookSecret)) {
    throw new AppError('Webhook signature is invalid', 401, 'INVALID_WEBHOOK_SIGNATURE');
  }
  let event;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    throw new AppError('Webhook payload is not valid JSON', 400, 'INVALID_WEBHOOK_PAYLOAD');
  }
  if (event.event === 'payment.captured') {
    const providerPayment = event.payload?.payment?.entity;
    if (!providerPayment?.order_id || !providerPayment?.id) {
      throw new AppError('Webhook payment payload is incomplete', 400, 'INVALID_WEBHOOK_PAYLOAD');
    }
    const payment = await paymentRepository.findByProviderOrderId(providerPayment.order_id);
    if (payment) {
      if (providerPayment.amount !== payment.amount || providerPayment.currency !== payment.currency) {
        throw new AppError('Webhook payment amount does not match the recorded order', 409, 'PAYMENT_DETAILS_MISMATCH');
      }
      if (payment.status === 'paid' && payment.providerPaymentId !== providerPayment.id) {
        throw new AppError('Payment order was already completed with another payment', 409, 'PAYMENT_ALREADY_COMPLETED');
      }
      const order = await Order.findById(payment.orderId);
      const table = order ? await Table.findById(order.tableId) : null;
      if (table) lifecycleService.assertTransition(table.status, 'payment_completed');
      payment.providerPaymentId = providerPayment.id;
      payment.status = 'paid';
      await paymentRepository.save(payment);
      if (order) {
        if (table) await lifecycleService.transition(table, 'payment_completed');
        paymentEvents.completed(payment.restaurantId, { orderId: order._id, paymentId: payment._id });
      }
    }
  }
  return { received: true, event: event.event };
}

async function getForOrder(orderId, user, tableToken) {
  await getAuthorizedOrder(orderId, user, tableToken);
  return paymentRepository.findForOrder(orderId);
}

module.exports = { createPaymentOrder, verify, handleWebhook, getForOrder };
