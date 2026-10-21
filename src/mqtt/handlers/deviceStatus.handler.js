const Device = require('../../models/Device');
const Sensor = require('../../models/Sensor');
const { emitToRestaurant } = require('../../realtime/socket.rooms');

async function handle({ restaurantId, tableId }, payload) {
  if (typeof payload.deviceId !== 'string' || typeof payload.online !== 'boolean') {
    throw new Error('Device status payload must include a string deviceId and boolean online');
  }
  const status = payload.online ? 'online' : 'offline';
  const lastSeenAt = new Date();
  const [device, sensor] = await Promise.all([
    Device.findOneAndUpdate(
      { restaurantId, tableId, deviceId: payload.deviceId },
      { $set: { status, lastSeenAt } },
      { new: true }
    ),
    Sensor.findOneAndUpdate(
      { restaurantId, tableId, deviceId: payload.deviceId },
      { $set: { status, lastSeenAt, lastReading: payload.reading ?? null } },
      { new: true }
    )
  ]);
  if (!device && !sensor) throw new Error('Device status event references an unregistered device or sensor');
  emitToRestaurant(restaurantId, 'device.status', { device, sensor });
  return { device, sensor };
}

module.exports = { handle };
