const User = require('../models/User');

module.exports = {
  findById: (id, projection) => User.findById(id, projection),
  findByEmail: (email, projection = '') => User.findOne({ email }).select(projection),
  findWaiters: (restaurantId) => User.find({ restaurantId, role: 'waiter', isActive: true }).select('name email createdAt').sort({ name: 1 }),
  create: (data) => User.create(data)
};
