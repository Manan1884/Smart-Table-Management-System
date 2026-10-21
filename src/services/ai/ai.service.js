const AIInsight = require('../../models/AIInsight');
const aiProvider = require('../../config/ai');
const analytics = require('../analytics/analytics.service');
const promptService = require('./prompt.service');
const insightService = require('./insight.service');

async function ask(restaurantId, question) {
  aiProvider.assertConfigured();
  const metrics = await analytics.assistantMetrics(restaurantId);
  const answer = await aiProvider.createCompletion(promptService.managerQuestion(question, metrics));
  const insight = await insightService.save({ restaurantId, question, answer, metrics });
  return { answer, metrics, insightId: insight._id };
}

async function listInsights(restaurantId) {
  return insightService.list(restaurantId);
}

module.exports = { ask, listInsights };
