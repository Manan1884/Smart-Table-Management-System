const AppError = require('../utils/AppError');

module.exports = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], { abortEarly: false, stripUnknown: true, convert: true });
  if (error) {
    return next(new AppError('Request validation failed', 400, 'REQUEST_VALIDATION_ERROR',
      error.details.map(({ path, message }) => ({ field: path.join('.'), message }))));
  }
  req[property] = value;
  next();
};
