const AIInsight = require('../../models/AIInsight');

async function save({ restaurantId, question, answer, metrics }) {
  return AIInsight.create({ restaurantId, question, answer, metrics });
}

async function list(restaurantId, limit = 50) {
  return AIInsight.find({ restaurantId }).sort({ createdAt: -1 }).limit(Math.min(100, limit));
}

module.exports = { save, list };
