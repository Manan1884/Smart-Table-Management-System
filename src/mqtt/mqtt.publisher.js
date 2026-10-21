const AppError = require('../utils/AppError');
const { tableTopic } = require('./mqtt.topics');

async function publish(client, restaurantId, tableId, channel, payload) {
  if (!client || !client.connected) throw new AppError('MQTT broker is not connected; configure MQTT_BROKER_URL', 503, 'MQTT_UNAVAILABLE');
  const topic = tableTopic(restaurantId, tableId, channel);
  await new Promise((resolve, reject) =>
    client.publish(topic, JSON.stringify(payload), { qos: 1 }, (error) => error ? reject(error) : resolve()));
  return topic;
}

module.exports = { publish };
