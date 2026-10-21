const Table = require('../models/Table');

module.exports = {
  findById: (id) => Table.findById(id),
  findForRestaurant: (restaurantId, { page = 1, limit = 25 } = {}) =>
    Table.find({ restaurantId }).populate('waiterId', 'name email').sort({ number: 1 }).skip((page - 1) * limit).limit(limit),
  countForRestaurant: (restaurantId) => Table.countDocuments({ restaurantId }),
  create: (data) => Table.create(data),
  updateById: (id, changes) => Table.findByIdAndUpdate(id, changes, { new: true, runValidators: true }),
  updateOccupancy: (id, changes) => Table.updateOne({ _id: id }, { $set: changes }),
  assignWaiter: (restaurantId, tableId, waiterId) =>
    Table.findOneAndUpdate({ _id: tableId, restaurantId }, { $set: { waiterId } }, { new: true }).populate('waiterId', 'name email'),
  findLive: (restaurantId) => Table.find({ restaurantId }).populate('waiterId', 'name').sort({ number: 1 })
};
