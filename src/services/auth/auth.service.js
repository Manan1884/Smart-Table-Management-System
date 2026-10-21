const User = require('../../models/User');
const Restaurant = require('../../models/Restaurant');
const AppError = require('../../utils/AppError');
const tokenService = require('./token.service');
const userRepository = require('../../repositories/user.repository');
const restaurantRepository = require('../../repositories/restaurant.repository');

async function register({ name, email, password, restaurantName }) {
  if (await userRepository.findByEmail(email)) throw new AppError('Email is already registered', 409, 'EMAIL_ALREADY_REGISTERED');
  const restaurant = await restaurantRepository.create({ name: restaurantName });
  try {
    const user = await userRepository.create({ name, email, passwordHash: password, role: 'manager', restaurantId: restaurant._id });
    return { user, ...tokenService.issue(user) };
  } catch (error) {
    await Restaurant.deleteOne({ _id: restaurant._id });
    throw error;
  }
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email, '+passwordHash');
  if (!user || !user.isActive || !(await user.verifyPassword(password))) {
    throw new AppError('Email or password is incorrect', 401, 'INVALID_CREDENTIALS');
  }
  return { user, ...tokenService.issue(user) };
}

async function refresh(refreshToken) {
  let payload;
  try {
    payload = tokenService.verifyRefresh(refreshToken);
  } catch {
    throw new AppError('Refresh token is invalid or expired', 401, 'INVALID_REFRESH_TOKEN');
  }
  const user = await userRepository.findById(payload.sub);
  if (!user || !user.isActive || user.tokenVersion !== payload.version) {
    throw new AppError('Refresh session has expired', 401, 'SESSION_EXPIRED');
  }
  user.tokenVersion += 1;
  await user.save();
  return { user, ...tokenService.issue(user) };
}

async function logout(user) {
  user.tokenVersion += 1;
  await user.save();
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, restaurantId: user.restaurantId };
}

module.exports = { register, login, refresh, logout, publicUser };
