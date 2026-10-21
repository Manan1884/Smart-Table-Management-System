const ServiceRequest = require('../../models/ServiceRequest');
const User = require('../../models/User');
const assignmentService = require('../table/tableAssignment.service');

async function routeToWaiter(restaurantId, table) {
  if (table.waiterId) {
    const assignedWaiter = await User.findOne({
      _id: table.waiterId, restaurantId, role: 'waiter', isActive: true
    }).select('_id');
    if (assignedWaiter) {
      const assignment = await assignmentService.assign({
        restaurantId, tableId: table._id, waiterId: assignedWaiter._id
      });
      return assignment.waiterId;
    }
  }
  const candidates = await User.find({ restaurantId, role: 'waiter', isActive: true }).select('_id').lean();
  if (!candidates.length) return null;
  const loads = await ServiceRequest.aggregate([
    { $match: { restaurantId: table.restaurantId, waiterId: { $in: candidates.map((candidate) => candidate._id) }, status: { $in: ['open', 'acknowledged'] } } },
    { $group: { _id: '$waiterId', activeRequests: { $sum: 1 } } }
  ]);
  const loadByWaiter = new Map(loads.map((entry) => [String(entry._id), entry.activeRequests]));
  candidates.sort((a, b) => (loadByWaiter.get(String(a._id)) || 0) - (loadByWaiter.get(String(b._id)) || 0));
  const assignment = await assignmentService.assign({
    restaurantId, tableId: table._id, waiterId: candidates[0]._id
  });
  return assignment.waiterId;
}

module.exports = { routeToWaiter };
