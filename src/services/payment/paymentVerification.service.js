const crypto = require('crypto');
const AppError = require('../../utils/AppError');

function verifyCheckoutSignature(orderId, paymentId, signature, secret) {
  if (!secret) throw new AppError('Razorpay is not configured', 503, 'PAYMENT_PROVIDER_UNAVAILABLE');
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(signature || '', 'hex');
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

function verifyWebhookSignature(rawBody, signature, secret) {
  if (!secret) throw new AppError('Razorpay webhook is not configured', 503, 'PAYMENT_WEBHOOK_UNAVAILABLE');
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest();
  const received = Buffer.from(signature || '', 'hex');
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

function assertProviderPaymentMatches(providerPayment, payment, orderId) {
  if (providerPayment.order_id !== orderId || providerPayment.amount !== payment.amount || providerPayment.currency !== payment.currency) {
    throw new AppError('Razorpay payment does not match the recorded order amount', 409, 'PAYMENT_DETAILS_MISMATCH');
  }
  if (!['captured', 'authorized'].includes(providerPayment.status)) {
    throw new AppError('Razorpay has not confirmed this payment', 409, 'PAYMENT_NOT_CONFIRMED');
  }
  if (providerPayment.status === 'authorized' && !providerPayment.captured) {
    throw new AppError('Payment is authorized but has not been captured', 409, 'PAYMENT_NOT_CAPTURED');
  }
}

module.exports = { verifyCheckoutSignature, verifyWebhookSignature, assertProviderPaymentMatches };
