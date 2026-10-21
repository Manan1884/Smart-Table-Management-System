const AnalyticsEvent = require('../models/AnalyticsEvent');
const Table = require('../models/Table');
const Order = require('../models/Order');
const ServiceRequest = require('../models/ServiceRequest');

module.exports = {
  createEvent: (data) => AnalyticsEvent.create(data),
  aggregateEvents: (pipeline) => AnalyticsEvent.aggregate(pipeline),
  countEvents: (filter) => AnalyticsEvent.countDocuments(filter),
  aggregateOrders: (pipeline) => Order.aggregate(pipeline),
  aggregateRequests: (pipeline) => ServiceRequest.aggregate(pipeline),
  countRequests: (filter) => ServiceRequest.countDocuments(filter),
  aggregateTables: (pipeline) => Table.aggregate(pipeline)
};
