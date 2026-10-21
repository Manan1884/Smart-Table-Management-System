const AppError = require('../utils/AppError');

module.exports = (param = 'restaurantId') => (req, res, next) => {
  const restaurantId = req.params[param] || req.body.restaurantId || req.query.restaurantId;
  if (!restaurantId) return next(new AppError('Restaurant scope is required', 400, 'RESTAURANT_SCOPE_REQUIRED'));
  if (req.user.role !== 'admin' && String(req.user.restaurantId) !== String(restaurantId)) {
    return next(new AppError('This resource belongs to another restaurant', 403, 'RESTAURANT_ACCESS_DENIED'));
  }
  req.restaurantId = restaurantId;
  next();
};
