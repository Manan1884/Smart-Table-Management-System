const ServiceRequest = require('../../models/ServiceRequest');
const AuditLog = require('../../models/AuditLog');
const constants = require('../../utils/constants');
const logger = require('../../config/logger');
const requestEvents = require('../../realtime/events/serviceRequest.events');

async function escalateStaleRequests(now = new Date()) {
  const cutoff = new Date(now.getTime() - constants.serviceRequestEscalationMs);
  const stale = await ServiceRequest.find({
    status: { $in: ['open', 'acknowledged'] },
    createdAt: { $lte: cutoff },
    escalatedAt: null
  }).limit(100);
  let escalated = 0;
  for (const request of stale) {
    const result = await ServiceRequest.updateOne(
      { _id: request._id, escalatedAt: null, status: { $in: ['open', 'acknowledged'] } },
      { $set: { escalatedAt: now } }
    );
    if (!result.modifiedCount) continue;
    await AuditLog.create({
      restaurantId: request.restaurantId,
      action: 'service_request.escalated',
      resourceType: 'ServiceRequest',
      resourceId: request._id,
      metadata: { waiterId: request.waiterId, ageMs: now.getTime() - request.createdAt.getTime() }
    });
    requestEvents.escalated(request.restaurantId, { requestId: request._id, tableId: request.tableId, waiterId: request.waiterId });
    escalated += 1;
  }
  if (escalated) logger.warn('Stale service requests escalated', { count: escalated });
  return escalated;
}

module.exports = { escalateStaleRequests };
