const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
  waiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  type: { type: String, enum: ['call_waiter', 'bill', 'water', 'assistance', 'other'], required: true },
  message: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ['open', 'acknowledged', 'completed'], default: 'open', index: true },
  acknowledgedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  responseTimeMs: { type: Number, default: null },
  escalatedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
