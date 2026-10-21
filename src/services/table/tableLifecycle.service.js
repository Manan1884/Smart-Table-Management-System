const { tableStatuses } = require('../../utils/enums');
const AppError = require('../../utils/AppError');
const events = require('../../realtime/events/table.events');

const transitions = Object.freeze({
  available: ['occupied', 'reserved', 'order_placed', 'bill_requested'],
  occupied: ['available', 'order_placed', 'bill_requested', 'cleaning_required'],
  reserved: ['occupied', 'available'],
  order_placed: ['food_preparing', 'available', 'bill_requested', 'payment_completed', 'cleaning_required'],
  food_preparing: ['food_served', 'available', 'bill_requested', 'payment_completed'],
  food_served: ['bill_requested', 'payment_completed', 'available'],
  bill_requested: ['payment_completed', 'available', 'cleaning_required'],
  payment_completed: ['cleaning_required', 'available'],
  cleaning_required: ['available']
});

function assertTransition(currentStatus, nextStatus, { force = false } = {}) {
  if (!tableStatuses.includes(nextStatus)) throw new AppError('Table status is not supported', 400, 'INVALID_TABLE_STATUS');
  if (!force && currentStatus !== nextStatus && !transitions[currentStatus]?.includes(nextStatus)) {
    throw new AppError(`Cannot change table from ${currentStatus} to ${nextStatus}`, 409, 'INVALID_TABLE_TRANSITION');
  }
}

async function transition(table, nextStatus, { force = false } = {}) {
  assertTransition(table.status, nextStatus, { force });
  if (table.status === nextStatus) return table;
  table.status = nextStatus;
  await table.save();
  events.updated(table.restaurantId, table);
  return table;
}

module.exports = { assertTransition, transition, transitions };
