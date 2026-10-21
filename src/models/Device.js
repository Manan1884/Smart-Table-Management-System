const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
  deviceId: { type: String, required: true, trim: true },
  type: { type: String, enum: ['esp32', 'sensor', 'display', 'other'], required: true },
  status: { type: String, enum: ['online', 'offline', 'unknown'], default: 'unknown' },
  lastSeenAt: { type: Date, default: null }
}, { timestamps: true });
deviceSchema.index({ restaurantId: 1, deviceId: 1 }, { unique: true });

module.exports = mongoose.model('Device', deviceSchema);
