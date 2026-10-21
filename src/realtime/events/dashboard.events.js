const { emitToRestaurant } = require('../socket.rooms');

module.exports = {
  refresh: (restaurantId, data = {}) => emitToRestaurant(restaurantId, 'dashboard.refresh', data)
};
