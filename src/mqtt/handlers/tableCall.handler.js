const Table = require('../../models/Table');
const requestService = require('../../services/serviceRequests/serviceRequest.service');

const types = new Set(['call_waiter', 'bill', 'water', 'assistance', 'other']);

async function handle({ restaurantId, tableId }, payload) {
  if (!types.has(payload.type)) throw new Error('Service request type is not supported');
  if (payload.message !== undefined && (typeof payload.message !== 'string' || payload.message.length > 500)) {
    throw new Error('Service request message must be a string of at most 500 characters');
  }
  const table = await Table.findOne({ _id: tableId, restaurantId });
  if (!table) throw new Error('Service request event references an unknown restaurant table');
  return requestService.create(table, payload);
}

module.exports = { handle };
