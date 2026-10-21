const { Joi, objectId } = require('./common.validator');
module.exports = {
  category: Joi.object({ name: Joi.string().trim().min(1).max(80).required(), description: Joi.string().trim().max(300).allow(''), sortOrder: Joi.number().integer().min(0).default(0) }),
  item: Joi.object({
    categoryId: objectId.required(),
    name: Joi.string().trim().min(1).max(120).required(),
    description: Joi.string().trim().max(1000).allow(''),
    price: Joi.number().positive().precision(2).required(),
    available: Joi.boolean().default(true),
    allergens: Joi.array().items(Joi.string().trim().max(50)).default([])
  }),
  updateItem: Joi.object({
    categoryId: objectId,
    name: Joi.string().trim().min(1).max(120),
    description: Joi.string().trim().max(1000).allow(''),
    price: Joi.number().positive().precision(2),
    available: Joi.boolean(),
    allergens: Joi.array().items(Joi.string().trim().max(50))
  }).min(1),
  id: Joi.object({ itemId: objectId.required() }),
  categoryId: Joi.object({ categoryId: objectId.required() })
};
