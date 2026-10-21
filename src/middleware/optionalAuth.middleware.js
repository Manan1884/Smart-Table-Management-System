const authMiddleware = require('./auth.middleware');

module.exports = (req, res, next) => {
  if (!req.get('authorization')) return next();
  return authMiddleware(req, res, next);
};
