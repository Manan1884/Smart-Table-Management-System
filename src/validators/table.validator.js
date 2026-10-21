const { Joi, objectId, pagination } = require('./common.validator');
module.exports = {
  create: Joi.object({
    number: Joi.string().trim().min(1).max(20).required(),
    capacity: Joi.number().integer().min(1).max(50).required(),
    zone: Joi.string().trim().max(80).allow('')
  }),
  update: Joi.object({
    number: Joi.string().trim().min(1).max(20),
    capacity: Joi.number().integer().min(1).max(50),
    zone: Joi.string().trim().max(80).allow(''),
    status: Joi.string().valid('available', 'occupied', 'reserved', 'order_placed', 'food_preparing', 'food_served', 'bill_requested', 'payment_completed', 'cleaning_required')
  }).min(1),
  list: Joi.object(pagination),
  id: Joi.object({ tableId: objectId.required() }),
  qr: Joi.object({ tableId: objectId.required() }),
  occupancy: Joi.object({ occupied: Joi.boolean().required(), deviceId: Joi.string().trim().max(100), confidence: Joi.number().min(0).max(1) })
};
