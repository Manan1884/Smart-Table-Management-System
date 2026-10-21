const mongoose = require('mongoose');

const tableZoneSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 300, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
tableZoneSchema.index({ restaurantId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('TableZone', tableZoneSchema);
