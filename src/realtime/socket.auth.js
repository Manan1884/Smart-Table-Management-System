const User = require('../repositories/user.repository');
const tokenService = require('../services/auth/token.service');
const rooms = require('./socket.rooms');

async function authenticateSocket(socket, next) {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Access token is required'));
    const claims = tokenService.verifyAccess(token);
    const user = await User.findById(claims.sub);
    if (!user || !user.isActive || user.tokenVersion !== claims.version) {
      return next(new Error('Session has expired'));
    }
    socket.data.restaurantId = String(user.restaurantId);
    socket.data.userId = String(user._id);
    socket.data.role = user.role;
    next();
  } catch {
    next(new Error('Access token is invalid or expired'));
  }
}

module.exports = { authenticateSocket };
