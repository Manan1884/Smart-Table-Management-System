const { Joi, objectId, pagination } = require('./common.validator');
module.exports = {
  create: Joi.object({ type: Joi.string().valid('call_waiter', 'bill', 'water', 'assistance', 'other').required(), message: Joi.string().trim().max(500).allow('') }),
  list: Joi.object({ ...pagination, status: Joi.string().valid('open', 'acknowledged', 'completed'), tableId: objectId }),
  id: Joi.object({ requestId: objectId.required() })
};
