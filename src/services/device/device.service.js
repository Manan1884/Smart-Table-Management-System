const Device = require('../../models/Device');
const Sensor = require('../../models/Sensor');
const Table = require('../../models/Table');
const AppError = require('../../utils/AppError');
const { publishToTable } = require('../../config/mqtt');

async function register(restaurantId, data) {
  const table = await Table.exists({ _id: data.tableId, restaurantId });
  if (!table) throw new AppError('Table was not found for this restaurant', 404, 'TABLE_NOT_FOUND');
  const device = await Device.findOneAndUpdate(
    { restaurantId, deviceId: data.deviceId },
    { $set: { ...data, restaurantId, status: 'unknown' } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  if (data.type === 'sensor') {
    await Sensor.findOneAndUpdate(
      { restaurantId, deviceId: data.deviceId },
      { $set: { tableId: data.tableId, sensorType: 'other', status: 'unknown' } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
  return device;
}

async function list(restaurantId, { page = 1, limit = 25 }) {
  const [items, total] = await Promise.all([
    Device.find({ restaurantId }).populate('tableId', 'number').sort({ deviceId: 1 }).skip((page - 1) * limit).limit(limit),
    Device.countDocuments({ restaurantId })
  ]);
  return { items, page, limit, total };
}

async function get(restaurantId, deviceId) {
  const device = await Device.findOne({ restaurantId, deviceId }).populate('tableId', 'number zone');
  if (!device) throw new AppError('Device was not found', 404, 'DEVICE_NOT_FOUND');
  return device;
}

async function command(restaurantId, deviceId, { command, payload }) {
  const device = await Device.findOne({ restaurantId, deviceId });
  if (!device) throw new AppError('Device was not found', 404, 'DEVICE_NOT_FOUND');
  const message = command === 'restart' ? { command: 'restart', ...payload } : payload;
  const channel = command === 'display' || command === 'led' ? command : 'command';
  const topic = await publishToTable(restaurantId, device.tableId, channel, message);
  return { deviceId, topic, published: true };
}

module.exports = { register, list, get, command };
