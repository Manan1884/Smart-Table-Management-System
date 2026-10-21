const { emitToRestaurant } = require('../socket.rooms');
const dashboard = require('./dashboard.events');

module.exports = {
  created: (restaurantId, order) => {
    emitToRestaurant(restaurantId, 'order.created', order);
    dashboard.refresh(restaurantId, { source: 'order.created', orderId: order._id });
  },
  updated: (restaurantId, order) => {
    emitToRestaurant(restaurantId, 'order.updated', order);
    dashboard.refresh(restaurantId, { source: 'order.updated', orderId: order._id });
  }
};
