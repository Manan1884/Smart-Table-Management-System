const ServiceRequest = require('../models/ServiceRequest');

module.exports = {
  create: (data) => ServiceRequest.create(data),
  findByIdForRestaurant: (restaurantId, requestId) => ServiceRequest.findOne({ _id: requestId, restaurantId }),
  findForRestaurant: (filter, { page = 1, limit = 25 } = {}) =>
    ServiceRequest.find(filter).populate('tableId', 'number zone').populate('waiterId', 'name email')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
  count: (filter) => ServiceRequest.countDocuments(filter),
  aggregate: (pipeline) => ServiceRequest.aggregate(pipeline),
  findStaleOpen: (cutoff) => ServiceRequest.find({
    status: 'open', createdAt: { $lte: cutoff }, escalatedAt: null
  }).limit(100)
};
