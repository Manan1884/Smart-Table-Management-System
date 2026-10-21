const { Joi, objectId } = require('./common.validator');
module.exports = {
  addCartItem: Joi.object({ menuItemId: objectId.required(), quantity: Joi.number().integer().min(1).max(50).required(), notes: Joi.string().trim().max(300).allow('') }),
  submit: Joi.object({ notes: Joi.string().trim().max(500).allow('') }),
  status: Joi.object({ status: Joi.string().valid('confirmed', 'preparing', 'ready', 'served', 'cancelled').required() }),
  id: Joi.object({ orderId: objectId.required() }),
  tableId: Joi.object({ tableId: objectId.required() })
};
