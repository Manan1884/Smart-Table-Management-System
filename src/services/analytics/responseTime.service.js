const ServiceRequest = require('../../models/ServiceRequest');
const analytics = require('./analytics.service');
const analyticsRepository = require('../../repositories/analytics.repository');

async function summarize(restaurantId, range) {
  return analytics.responseTimes(restaurantId, range);
}

async function recordAcknowledgement(request, acknowledgedAt = new Date()) {
  request.acknowledgedAt = acknowledgedAt;
  request.responseTimeMs = Math.max(0, acknowledgedAt.getTime() - request.createdAt.getTime());
  await request.save();
  return request.responseTimeMs;
}

async function rawAcknowledgements(restaurantId, range) {
  const filter = { ...analytics.dateFilter(restaurantId, range), responseTimeMs: { $ne: null } };
  return analyticsRepository.aggregateRequests([
    { $match: filter },
    { $project: { type: 1, responseTimeMs: 1, createdAt: 1, acknowledgedAt: 1 } },
    { $sort: { createdAt: -1 } },
    { $limit: 1000 }
  ]);
}

module.exports = { summarize, recordAcknowledgement, rawAcknowledgements };
