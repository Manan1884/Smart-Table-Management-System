const { Joi } = require('./common.validator');
module.exports = {
  update: Joi.object({
    name: Joi.string().trim().min(2).max(120),
    address: Joi.string().trim().max(300).allow(''),
    phone: Joi.string().trim().max(30).allow(''),
    timezone: Joi.string().trim().max(60)
  }).min(1)
};
