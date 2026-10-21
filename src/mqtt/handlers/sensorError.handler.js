const Sensor = require('../../models/Sensor');
const AnalyticsEvent = require('../../models/AnalyticsEvent');
const { emitToRestaurant } = require('../../realtime/socket.rooms');

async function handle({ restaurantId, tableId }, payload) {
  if (typeof payload.message !== 'string' || payload.message.trim().length === 0 || payload.message.length > 500) {
    throw new Error('Sensor error payload must include a message of at most 500 characters');
  }
  if (payload.deviceId) {
    await Sensor.findOneAndUpdate(
      { restaurantId, tableId, deviceId: payload.deviceId },
      { $set: { status: 'error', lastSeenAt: new Date(), lastReading: { error: payload.message } }, $setOnInsert: { sensorType: 'other' } },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  const event = await AnalyticsEvent.create({
    restaurantId, tableId, type: 'sensor_error',
    metadata: { deviceId: payload.deviceId || null, message: payload.message.trim() }
  });
  emitToRestaurant(restaurantId, 'sensor.error', {
    tableId, deviceId: payload.deviceId || null, message: payload.message.trim(), occurredAt: event.occurredAt
  });
  return event;
}

module.exports = { handle };
