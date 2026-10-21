const Restaurant = require('../models/Restaurant');
const aiService = require('../services/ai/ai.service');
const { env } = require('../config/env');
const logger = require('../config/logger');

async function run() {
  if (!env.aiApiKey) {
    logger.info('Scheduled AI insights skipped; AI_API_KEY is not configured');
    return 0;
  }
  const restaurants = await Restaurant.find({ isActive: true }).select('_id').lean();
  let saved = 0;
  for (const restaurant of restaurants) {
    await aiService.ask(String(restaurant._id), 'Summarize this restaurant’s operational trends and identify the highest-volume service request table from the available metrics.');
    saved += 1;
  }
  logger.info('Scheduled AI insights generated', { count: saved });
  return saved;
}

module.exports = { run };
