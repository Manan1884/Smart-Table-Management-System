const { Joi } = require('./common.validator');
module.exports = {
  range: Joi.object({
    from: Joi.date().iso(),
    to: Joi.date().iso().greater(Joi.ref('from'))
  }),
  ask: Joi.object({ question: Joi.string().trim().min(5).max(1000).required() })
};
