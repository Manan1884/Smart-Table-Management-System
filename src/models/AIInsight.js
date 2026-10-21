const mongoose = require('mongoose');

const aiInsightSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  question: { type: String, required: true, maxlength: 1000 },
  answer: { type: String, required: true },
  metrics: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('AIInsight', aiInsightSchema);
