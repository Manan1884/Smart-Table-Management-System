const topics = require('./mqtt.topics');
const handlers = {
  occupancy: require('./handlers/occupancy.handler'),
  'service-request': require('./handlers/tableCall.handler'),
  'device-status': require('./handlers/deviceStatus.handler'),
  'sensor-error': require('./handlers/sensorError.handler')
};
const logger = require('../config/logger');

function subscribe(client) {
  client.subscribe([
    'restaurant/+/table/+/occupancy',
    'restaurant/+/table/+/service-request',
    'restaurant/+/table/+/device-status',
    'restaurant/+/table/+/sensor-error'
  ], { qos: 1 }, (error) => {
    if (error) logger.error('Unable to subscribe to MQTT device topics', { message: error.message });
  });
}

async function dispatch(topic, rawPayload) {
  const parsed = topics.parse(topic);
  if (!parsed) return;
  let payload;
  try {
    payload = JSON.parse(rawPayload.toString());
  } catch {
    throw new Error('MQTT payload must be valid JSON');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('MQTT payload must be a JSON object');
  const handler = handlers[parsed.eventType];
  if (!handler) throw new Error(`No handler configured for MQTT event ${parsed.eventType}`);
  return handler.handle(parsed, payload);
}

module.exports = { subscribe, dispatch };
