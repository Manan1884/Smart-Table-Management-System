const ServiceRequest = require('../../models/ServiceRequest');
const AnalyticsEvent = require('../../models/AnalyticsEvent');
const AppError = require('../../utils/AppError');
const requestRepository = require('../../repositories/serviceRequest.repository');
const routingService = require('./requestRouting.service');
const responseTimeService = require('../analytics/responseTime.service');
const requestEvents = require('../../realtime/events/serviceRequest.events');
const lifecycleService = require('../table/tableLifecycle.service');

async function create(table, data) {
  if (data.type === 'bill') lifecycleService.assertTransition(table.status, 'bill_requested');
  const routing = await routingService.assign(table);
  const request = await requestRepository.create({
    restaurantId: table.restaurantId, tableId: table._id, waiterId: routing.waiterId,
    type: data.type, message: data.message || ''
  });
  await AnalyticsEvent.create({
    restaurantId: table.restaurantId, tableId: table._id, type: 'service_request_created',
    metadata: { requestId: request._id, requestType: request.type, waiterId: request.waiterId, assignmentId: routing.assignmentId }
  });
  if (request.type === 'bill') await lifecycleService.transition(table, 'bill_requested');
  requestEvents.created(table.restaurantId, request);
  return request;
}

async function list(restaurantId, { page = 1, limit = 25, status, tableId } = {}, user) {
  const filter = { restaurantId };
  if (user?.role === 'waiter') filter.waiterId = user._id;
  if (status) filter.status = status;
  if (tableId) filter.tableId = tableId;
  const [items, total] = await Promise.all([
    requestRepository.findForRestaurant(filter, { page, limit }),
    requestRepository.count(filter)
  ]);
  return { items, page, limit, total };
}

async function changeStatus(restaurantId, requestId, action, user) {
  const request = await requestRepository.findByIdForRestaurant(restaurantId, requestId);
  if (!request) throw new AppError('Service request was not found', 404, 'SERVICE_REQUEST_NOT_FOUND');
  if (user.role === 'waiter' && String(request.waiterId) !== String(user._id)) {
    throw new AppError('This request is assigned to another waiter', 403, 'REQUEST_ACCESS_DENIED');
  }
  const now = new Date();
  if (action === 'acknowledge') {
    if (request.status !== 'open') throw new AppError('Only open requests can be acknowledged', 409, 'INVALID_REQUEST_TRANSITION');
    request.status = 'acknowledged';
    await responseTimeService.recordAcknowledgement(request, now);
  } else {
    if (request.status !== 'acknowledged') throw new AppError('Only acknowledged requests can be completed', 409, 'INVALID_REQUEST_TRANSITION');
    request.status = 'completed';
    request.completedAt = now;
  }
  await request.save();
  requestEvents.updated(restaurantId, request);
  return request;
}

module.exports = { create, list, changeStatus };
