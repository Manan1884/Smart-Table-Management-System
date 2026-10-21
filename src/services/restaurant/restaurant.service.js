const AppError = require('../../utils/AppError');
const restaurantRepository = require('../../repositories/restaurant.repository');

async function get(restaurantId) {
  const restaurant = await restaurantRepository.findById(restaurantId);
  if (!restaurant || !restaurant.isActive) throw new AppError('Restaurant was not found', 404, 'RESTAURANT_NOT_FOUND');
  return restaurant;
}

async function update(restaurantId, changes) {
  const restaurant = await restaurantRepository.updateById(restaurantId, changes);
  if (!restaurant) throw new AppError('Restaurant was not found', 404, 'RESTAURANT_NOT_FOUND');
  return restaurant;
}

module.exports = { get, update };
