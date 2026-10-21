const mongoose = require('mongoose');
const Table = require('../../models/Table');
const Order = require('../../models/Order');
const ServiceRequest = require('../../models/ServiceRequest');
const AnalyticsEvent = require('../../models/AnalyticsEvent');
const analyticsRepository = require('../../repositories/analytics.repository');

function dateFilter(restaurantId, { from, to } = {}) {
  const filter = { restaurantId: new mongoose.Types.ObjectId(restaurantId) };
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  return filter;
}

async function overview(restaurantId) {
  const [tables, orders, openRequests, revenue] = await Promise.all([
    analyticsRepository.aggregateTables([{ $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId) } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    analyticsRepository.aggregateOrders([{ $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId), createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    analyticsRepository.countRequests({ restaurantId, status: { $in: ['open', 'acknowledged'] } }),
    analyticsRepository.aggregateOrders([{ $match: { restaurantId: new mongoose.Types.ObjectId(restaurantId), status: { $ne: 'cancelled' }, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }, { $group: { _id: null, total: { $sum: '$total' } } }])
  ]);
  return { tablesByStatus: tables, ordersLast24HoursByStatus: orders, openServiceRequests: openRequests, grossOrderValueLast24Hours: revenue[0]?.total || 0 };
}

async function liveTables(restaurantId) {
  return require('../../repositories/table.repository').findLive(restaurantId);
}

async function responseTimes(restaurantId, range) {
  const filter = { ...dateFilter(restaurantId, range), responseTimeMs: { $ne: null } };
  const [stats, byType] = await Promise.all([
    analyticsRepository.aggregateRequests([{ $match: filter }, { $group: { _id: null, averageMs: { $avg: '$responseTimeMs' }, count: { $sum: 1 }, minMs: { $min: '$responseTimeMs' }, maxMs: { $max: '$responseTimeMs' } } }]),
    analyticsRepository.aggregateRequests([{ $match: filter }, { $group: { _id: '$type', averageMs: { $avg: '$responseTimeMs' }, count: { $sum: 1 } } }, { $sort: { count: -1 } }])
  ]);
  return { overall: stats[0] || { averageMs: null, count: 0, minMs: null, maxMs: null }, byRequestType: byType };
}

async function occupancy(restaurantId, range) {
  const filter = { ...dateFilter(restaurantId, range), type: 'occupancy' };
  const [byTable, transitions] = await Promise.all([
    analyticsRepository.aggregateEvents([{ $match: filter }, { $group: { _id: '$tableId', transitions: { $sum: 1 }, occupiedTransitions: { $sum: { $cond: ['$metadata.occupied', 1, 0] } } } }, { $sort: { transitions: -1 } }]),
    analyticsRepository.countEvents(filter)
  ]);
  return { transitions, byTable };
}

async function orders(restaurantId, range) {
  return analyticsRepository.aggregateOrders([
    { $match: dateFilter(restaurantId, range) },
    { $group: { _id: '$status', count: { $sum: 1 }, grossValue: { $sum: '$total' }, averageOrderValue: { $avg: '$total' } } },
    { $sort: { count: -1 } }
  ]);
}

async function peakHours(restaurantId, range) {
  return analyticsRepository.aggregateOrders([
    { $match: dateFilter(restaurantId, range) },
    { $group: { _id: { $hour: '$createdAt' }, orderCount: { $sum: 1 }, grossValue: { $sum: '$total' } } },
    { $sort: { orderCount: -1, '_id.hour': 1 } }
  ]);
}

async function topServiceTables(restaurantId, range) {
  return analyticsRepository.aggregateRequests([
    { $match: dateFilter(restaurantId, range) },
    { $group: { _id: '$tableId', requestCount: { $sum: 1 }, averageResponseMs: { $avg: '$responseTimeMs' } } },
    { $sort: { requestCount: -1 } }, { $limit: 10 },
    { $lookup: { from: 'tables', localField: '_id', foreignField: '_id', as: 'table' } },
    { $unwind: { path: '$table', preserveNullAndEmptyArrays: true } },
    { $project: { _id: 0, tableId: '$_id', tableNumber: '$table.number', requestCount: 1, averageResponseMs: 1 } }
  ]);
}

async function assistantMetrics(restaurantId) {
  const range = { from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), to: new Date() };
  const [overviewData, responseTimeData, topTables, peakHourData] = await Promise.all([
    overview(restaurantId), responseTimes(restaurantId, range), topServiceTables(restaurantId, range), peakHours(restaurantId, range)
  ]);
  return { period: 'last 7 days for request and order metrics; current counts for overview', overview: overviewData, responseTimes: responseTimeData, topServiceRequestTables: topTables, peakOrderHours: peakHourData };
}

module.exports = { dateFilter, overview, liveTables, responseTimes, occupancy, orders, peakHours, assistantMetrics };
