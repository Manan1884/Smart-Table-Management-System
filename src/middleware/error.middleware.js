const logger = require('../config/logger');

module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  const code = err.code || (err.name === 'ValidationError' ? 'VALIDATION_ERROR' : 'INTERNAL_SERVER_ERROR');
  const message = status >= 500 && !err.isOperational ? 'An unexpected server error occurred' : err.message;
  if (status >= 500) logger.error('Request failed', { requestId: req.requestId, message: err.message, stack: err.stack });
  const body = { success: false, message, code, requestId: req.requestId };
  if (err.errors) body.errors = err.errors;
  if (err.name === 'ValidationError') body.errors = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
  if (err.code === 11000) {
    body.message = 'A record with this value already exists';
    body.code = 'DUPLICATE_RESOURCE';
  }
  res.status(err.code === 11000 ? 409 : status).json(body);
};
