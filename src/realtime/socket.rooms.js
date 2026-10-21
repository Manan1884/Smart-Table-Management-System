let io;

function configure(serverInstance) {
  io = serverInstance;
}

function roomName(restaurantId) {
  return `restaurant:${restaurantId}`;
}

function joinRestaurant(socket, restaurantId) {
  socket.join(roomName(restaurantId));
}

function emitToRestaurant(restaurantId, event, data) {
  if (io) io.to(roomName(restaurantId)).emit(event, data);
}

module.exports = { configure, roomName, joinRestaurant, emitToRestaurant };
