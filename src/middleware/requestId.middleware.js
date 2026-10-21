const { randomUUID } = require('crypto');

module.exports = (req, res, next) => {
  req.requestId = req.get('x-request-id') || randomUUID();
  res.set('x-request-id', req.requestId);
  next();
};
