const waiterRouting = require('../waiter/waiterRouting.service');
const WaiterAssignment = require('../../models/WaiterAssignment');

async function assign(table) {
  const waiterId = await waiterRouting.routeToWaiter(table.restaurantId, table);
  if (waiterId) {
    const assignment = await WaiterAssignment.findOne({ restaurantId: table.restaurantId, tableId: table._id, waiterId, active: true });
    return { waiterId, assignmentId: assignment?._id || null };
  }
  return { waiterId: null, assignmentId: null };
}

module.exports = { assign };
