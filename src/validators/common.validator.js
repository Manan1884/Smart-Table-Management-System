const Joi = require('joi');

const objectId = Joi.string().hex().length(24);
const pagination = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(25)
};

module.exports = { Joi, objectId, pagination };
