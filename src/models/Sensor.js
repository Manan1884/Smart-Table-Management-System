const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
  deviceId: { type: String, required: true, trim: true },
  sensorType: { type: String, enum: ['PIR', 'IR', 'pressure', 'ultrasonic', 'other'], default: 'other' },
  status: { type: String, enum: ['online', 'offline', 'error', 'unknown'], default: 'unknown' },
  lastReading: { type: mongoose.Schema.Types.Mixed, default: null },
  lastSeenAt: { type: Date, default: null }
}, { timestamps: true });
sensorSchema.index({ restaurantId: 1, deviceId: 1 }, { unique: true });

module.exports = mongoose.model('Sensor', sensorSchema);
