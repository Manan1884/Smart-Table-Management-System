const AppError = require('../../utils/AppError');
const tableRepository = require('../../repositories/table.repository');
const { createQrCredential, buildTableQrUrl } = require('../../utils/qr');
const tableEvents = require('../../realtime/events/table.events');
const { env } = require('../../config/env');
const auditService = require('../audit/audit.service');
const lifecycleService = require('./tableLifecycle.service');

function qrResponse(table, token) {
  const tableData = table.toObject();
  delete tableData.qrTokenHash;
  return {
    ...tableData,
    qrToken: token,
    qrUrl: buildTableQrUrl(env.clientUrl, table._id, token)
  };
}

async function list(restaurantId, { page = 1, limit = 25 } = {}) {
  const [items, total] = await Promise.all([
    tableRepository.findForRestaurant(restaurantId, { page, limit }),
    tableRepository.countForRestaurant(restaurantId)
  ]);
  return { items, page, limit, total };
}

async function create(restaurantId, data, actorId) {
  const { token, tokenHash } = createQrCredential();
  const table = await tableRepository.create({ ...data, restaurantId, qrTokenHash: tokenHash });
  await auditService.record({
    restaurantId, actorId, action: 'table.created', resourceType: 'Table', resourceId: table._id,
    metadata: { number: table.number }
  });
  return qrResponse(table, token);
}

async function get(tableId) {
  const table = await tableRepository.findById(tableId).populate('waiterId', 'name email');
  if (!table) throw new AppError('Table was not found', 404, 'TABLE_NOT_FOUND');
  return table;
}

async function update(tableId, data) {
  let table;
  if (data.status) {
    table = await tableRepository.findById(tableId);
    if (!table) throw new AppError('Table was not found', 404, 'TABLE_NOT_FOUND');
    await lifecycleService.transition(table, data.status);
    const { status, ...otherChanges } = data;
    if (Object.keys(otherChanges).length) Object.assign(table, otherChanges);
    if (Object.keys(otherChanges).length) await table.save();
  } else {
    table = await tableRepository.updateById(tableId, data);
  }
  if (!table) throw new AppError('Table was not found', 404, 'TABLE_NOT_FOUND');
  if (!data.status) tableEvents.updated(table.restaurantId, table);
  return table;
}

async function regenerateQr(table, actorId) {
  const { token, tokenHash } = createQrCredential();
  table.qrTokenHash = tokenHash;
  await table.save();
  await auditService.record({
    restaurantId: table.restaurantId, actorId, action: 'table.qr_regenerated',
    resourceType: 'Table', resourceId: table._id
  });
  return { ...qrResponse(table, token), tableId: table._id };
}

const updateOccupancy = (table, data) => require('../occupancy/occupancy.service').record(table, data);

module.exports = { list, create, get, update, regenerateQr, updateOccupancy };
