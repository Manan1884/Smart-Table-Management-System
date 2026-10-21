const { emitToRestaurant } = require('../socket.rooms');
const dashboard = require('./dashboard.events');

module.exports = {
  created: (restaurantId, request) => {
    emitToRestaurant(restaurantId, 'serviceRequest.created', request);
    dashboard.refresh(restaurantId, { source: 'serviceRequest.created', requestId: request._id });
  },
  updated: (restaurantId, request) => {
    emitToRestaurant(restaurantId, 'serviceRequest.updated', request);
    dashboard.refresh(restaurantId, { source: 'serviceRequest.updated', requestId: request._id });
  },
  escalated: (restaurantId, request) => {
    emitToRestaurant(restaurantId, 'serviceRequest.escalated', request);
    dashboard.refresh(restaurantId, { source: 'serviceRequest.escalated', requestId: request.requestId });
  }
};
