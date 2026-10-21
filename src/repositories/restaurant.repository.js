const Restaurant = require('../models/Restaurant');

module.exports = {
  findById: (id) => Restaurant.findById(id),
  create: (data) => Restaurant.create(data),
  updateById: (id, changes) => Restaurant.findByIdAndUpdate(id, changes, { new: true, runValidators: true })
};
