const { Server } = require('socket.io');
const { env } = require('../config/env');
const { authenticateSocket } = require('./socket.auth');
const rooms = require('./socket.rooms');

function initializeSocket(server) {
  const io = new Server(server, {
    cors: { origin: env.clientUrl, credentials: true }
  });
  io.use(authenticateSocket);
  io.on('connection', (socket) => {
    rooms.joinRestaurant(socket, socket.data.restaurantId);
  });
  rooms.configure(io);
  return io;
}

module.exports = {
  initializeSocket,
  emitToRestaurant: rooms.emitToRestaurant
};
