const { emitToRestaurant } = require('../socket.rooms');
const dashboard = require('./dashboard.events');

module.exports = {
  updated: (restaurantId, table) => {
    emitToRestaurant(restaurantId, 'table.updated', table);
    dashboard.refresh(restaurantId, { source: 'table.updated', tableId: table._id });
  },
  occupancy: (restaurantId, table) => {
    emitToRestaurant(restaurantId, 'table.occupancy', table);
    dashboard.refresh(restaurantId, { source: 'table.occupancy', tableId: table._id });
  }
};
