const { emitToRestaurant } = require('../socket.rooms');
const dashboard = require('./dashboard.events');

module.exports = {
  completed: (restaurantId, payment) => {
    emitToRestaurant(restaurantId, 'payment.completed', payment);
    dashboard.refresh(restaurantId, { source: 'payment.completed', orderId: payment.orderId });
  }
};
