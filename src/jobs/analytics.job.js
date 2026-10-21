const mongoose = require('mongoose');
const Order = require('../models/Order');
const ServiceRequest = require('../models/ServiceRequest');
const logger = require('../config/logger');

async function run(now = new Date()) {
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const [orders, requests] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: since, $lt: now } } },
      { $group: { _id: '$restaurantId', count: { $sum: 1 }, grossValue: { $sum: '$total' } } }
    ]),
    ServiceRequest.aggregate([
      { $match: { createdAt: { $gte: since, $lt: now } } },
      { $group: { _id: '$restaurantId', count: { $sum: 1 }, averageResponseMs: { $avg: '$responseTimeMs' } } }
    ])
  ]);
  const restaurants = new Set([...orders, ...requests].map((item) => String(item._id)));
  for (const restaurantId of restaurants) {
    const orderSummary = orders.find((item) => String(item._id) === restaurantId);
    const requestSummary = requests.find((item) => String(item._id) === restaurantId);
    logger.info('Daily restaurant analytics summary', {
      restaurantId,
      periodStart: since.toISOString(),
      orderCount: orderSummary?.count || 0,
      grossOrderValue: orderSummary?.grossValue || 0,
      serviceRequestCount: requestSummary?.count || 0,
      averageResponseMs: requestSummary?.averageResponseMs ?? null
    });
  }
  return restaurants.size;
}

module.exports = { run };
