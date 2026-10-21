const Table = require('../../models/Table');
const occupancyService = require('../../services/occupancy/occupancy.service');

async function handle({ restaurantId, tableId }, payload) {
  const table = await Table.findOne({ _id: tableId, restaurantId });
  if (!table) throw new Error('Occupancy event references an unknown restaurant table');
  return occupancyService.record(table, payload, 'sensor');
}

module.exports = { handle };
