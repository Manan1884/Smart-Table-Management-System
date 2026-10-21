const { Joi, objectId, pagination } = require('./common.validator');
module.exports = {
  register: Joi.object({ deviceId: Joi.string().trim().min(1).max(100).required(), tableId: objectId.required(), type: Joi.string().valid('esp32', 'sensor', 'display', 'other').required() }),
  list: Joi.object(pagination),
  id: Joi.object({ deviceId: Joi.string().trim().required() }),
  command: Joi.object({ command: Joi.string().valid('display', 'led', 'restart').required(), payload: Joi.object().default({}) })
};
