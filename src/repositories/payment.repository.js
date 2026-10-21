const Payment = require('../models/Payment');

module.exports = {
  create: (data) => Payment.create(data),
  findByProviderOrderId: (providerOrderId) => Payment.findOne({ providerOrderId }),
  findForOrder: (orderId) => Payment.find({ orderId }).sort({ createdAt: -1 }),
  save: (payment) => payment.save()
};
