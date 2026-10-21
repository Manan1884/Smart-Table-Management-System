const mongoose = require('mongoose');

const tableSessionSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
  startedAt: { type: Date, required: true, default: Date.now },
  endedAt: { type: Date, default: null },
  durationMs: { type: Number, default: null },
  source: { type: String, enum: ['sensor', 'staff', 'qr'], default: 'sensor' }
}, { timestamps: true });
tableSessionSchema.index({ tableId:  1, endedAt: 1 });

module.exports = mongoose.model('TableSession', tableSessionSchema);
