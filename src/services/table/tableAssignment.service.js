const WaiterAssignment = require('../../models/WaiterAssignment');
const tableRepository = require('../../repositories/table.repository');
const User = require('../../repositories/user.repository');
const AppError = require('../../utils/AppError');
const auditService = require('../audit/audit.service');
const tableEvents = require('../../realtime/events/table.events');

async function assign({ restaurantId, tableId, waiterId, assignedBy }) {
  const table = await tableRepository.findById(tableId);
  const [previous, waiter] = await Promise.all([
    WaiterAssignment.findOne({ restaurantId, tableId, active: true }),
    User.findById(waiterId)
  ]);
  if (!table || String(table.restaurantId) !== String(restaurantId)) throw new AppError('Table was not found', 404, 'TABLE_NOT_FOUND');
  if (!waiter || String(waiter.restaurantId) !== String(restaurantId) || waiter.role !== 'waiter' || !waiter.isActive) {
    throw new AppError('Active waiter was not found', 404, 'WAITER_NOT_FOUND');
  }
  if (previous && String(previous.waiterId) === String(waiterId)) {
    const populatedTable = await table.populate('waiterId', 'name email');
    return { ...populatedTable.toObject(), assignment: previous };
  }
  if (previous) {
    previous.active = false;
    previous.unassignedAt = new Date();
    await previous.save();
  }
  table.waiterId = waiterId;
  await table.save();
  const assignment = await WaiterAssignment.create({ restaurantId, tableId, waiterId, assignedBy });
  await auditService.record({
    restaurantId, actorId: assignedBy, action: 'waiter.assigned',
    resourceType: 'Table', resourceId: tableId, metadata: { waiterId }
  });
  const populatedTable = await table.populate('waiterId', 'name email');
  tableEvents.updated(restaurantId, populatedTable);
  return { ...populatedTable.toObject(), assignment };
}

module.exports = { assign };
