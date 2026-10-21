const { getClient } = require('../../config/razorpay');

async function createOrder({ amount, receipt }) {
  return getClient().orders.create({ amount, currency: 'INR', receipt });
}

async function fetchPayment(paymentId) {
  return getClient().payments.fetch(paymentId);
}

module.exports = { createOrder, fetchPayment };
