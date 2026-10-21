const { Joi, objectId } = require('./common.validator');
module.exports = {
  orderId: Joi.object({ orderId: objectId.required() }),
  verify: Joi.object({
    razorpay_order_id: Joi.string().required(),
    razorpay_payment_id: Joi.string().required(),
    razorpay_signature: Joi.string().required()
  })
};
