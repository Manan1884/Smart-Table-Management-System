const AuditLog = require('../../models/AuditLog');

function record({ restaurantId, actorId, action, resourceType, resourceId, metadata = {} }) {
  return AuditLog.create({ restaurantId, actorId: actorId || null, action, resourceType, resourceId: resourceId || null, metadata });
}

module.exports = { record };
