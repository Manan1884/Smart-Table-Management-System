const Razorpay = require('razorpay');
const { env } = require('./env');
const AppError = require('../utils/AppError');

function getClient() {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    throw new AppError('Razorpay is not configured; set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET', 503, 'PAYMENT_PROVIDER_UNAVAILABLE');
  }
  return new Razorpay({ key_id: env.razorpayKeyId, key_secret: env.razorpayKeySecret });
}

module.exports = { getClient };
