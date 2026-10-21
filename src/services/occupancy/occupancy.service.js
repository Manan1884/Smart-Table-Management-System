const Table = require('../../models/Table');
const TableSession = require('../../models/TableSession');
const AnalyticsEvent = require('../../models/AnalyticsEvent');
const decisionService = require('./occupancyDecision.service');
const tableEvents = require('../../realtime/events/table.events');

async function record(table, input, source = 'sensor') {
  const decision = decisionService.decide(input);
  const wasOccupied = table.status === 'occupied' || Boolean(table.occupiedSince);
  if (decision.occupied && table.status === 'available') table.status = 'occupied';
  if (!decision.occupied && table.status === 'occupied') table.status = 'available';
  table.occupiedSince = decision.occupied ? (table.occupiedSince || decision.occurredAt) : null;
  table.lastOccupancyAt = decision.occurredAt;
  if (decision.confidence !== null) table.occupancyConfidence = decision.confidence;
  await table.save();

  if (decision.occupied && !wasOccupied) {
    await TableSession.create({
      restaurantId: table.restaurantId, tableId: table._id,
      startedAt: decision.occurredAt, source
    });
  } else if (!decision.occupied && wasOccupied) {
    const session = await TableSession.findOne({ tableId: table._id, endedAt: null }).sort({ startedAt: -1 });
    if (session) {
      session.endedAt = decision.occurredAt;
      session.durationMs = Math.max(0, session.endedAt.getTime() - session.startedAt.getTime());
      await session.save();
    }
  }

  await AnalyticsEvent.create({
    restaurantId: table.restaurantId, tableId: table._id, type: 'occupancy',
    occurredAt: decision.occurredAt,
    metadata: {
      occupied: decision.occupied,
      confidence: decision.confidence,
      sensorType: decision.sensorType,
      requiresReview: decision.requiresReview,
      source: source
    }
  });
  tableEvents.occupancy(table.restaurantId, table);
  return table;
}

async function updateByIds(restaurantId, tableId, input) {
  const table = await Table.findOne({ _id: tableId, restaurantId });
  if (!table) throw new Error('Occupancy event references an unknown restaurant table');
  return record(table, input, 'sensor');
}

module.exports = { record, updateByIds };
