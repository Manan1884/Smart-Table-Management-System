const { Joi, objectId } = require('./common.validator');

module.exports = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().email().lowercase().required(),
    password: Joi.string().min(10).max(128).required(),
    restaurantName: Joi.string().trim().min(2).max(120).required()
  }),
  login: Joi.object({ email: Joi.string().trim().email().lowercase().required(), password: Joi.string().required() }),
  refresh: Joi.object({ refreshToken: Joi.string().required() }),
  createWaiter: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().email().lowercase().required(),
    password: Joi.string().min(10).max(128).required()
  }),
  idParams: Joi.object({ restaurantId: objectId.required() })
};
