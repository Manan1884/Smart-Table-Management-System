const ServiceRequest = require('../../models/ServiceRequest');
const AppError = require('../../utils/AppError');
const userRepository = require('../../repositories/user.repository');
const assignmentService = require('../table/tableAssignment.service');

async function list(restaurantId) {
  return userRepository.findWaiters(restaurantId);
}

async function create(restaurantId, { name, email, password }) {
  if (await userRepository.findByEmail(email)) throw new AppError('Email is already registered', 409, 'EMAIL_ALREADY_REGISTERED');
  const waiter = await userRepository.create({ name, email, passwordHash: password, role: 'waiter', restaurantId });
  return { id: waiter._id, name: waiter.name, email: waiter.email, role: waiter.role };
}

async function assign(restaurantId, waiterId, tableId, assignedBy) {
  return assignmentService.assign({ restaurantId, waiterId, tableId, assignedBy });
}

async function requests(restaurantId, waiterId, user) {
  if (user.role === 'waiter' && String(user._id) !== String(waiterId)) {
    throw new AppError('Waiters may only view their own requests', 403, 'FORBIDDEN');
  }
  return ServiceRequest.find({ restaurantId, waiterId }).populate('tableId', 'number zone').sort({ createdAt: -1 }).limit(100);
}

module.exports = { list, create, assign, requests };
