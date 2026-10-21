const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  number: { type: String, required: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  zone: { type: String, trim: true, default: '' },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'order_placed', 'food_preparing', 'food_served', 'bill_requested', 'payment_completed', 'cleaning_required'],
    default: 'available',
    index: true
  },
  qrTokenHash: { type: String, required: true, unique: true, select: false },
  waiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  occupiedSince: { type: Date, default: null },
  lastOccupancyAt: { type: Date, default: null },
  occupancyConfidence: { type: Number, min: 0, max: 1, default: null }
}, { timestamps: true });
tableSchema.index({ restaurantId: 1, number: 1 }, { unique: true });

module.exports = mongoose.model('Table', tableSchema);
