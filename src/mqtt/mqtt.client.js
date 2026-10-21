const mqtt = require('mqtt');
const logger = require('../config/logger');
const { env } = require('../config/env');
const subscriber = require('./mqtt.subscriber');
const publisher = require('./mqtt.publisher');
const AppError = require('../utils/AppError');

let client;

function startMqtt() {
  if (!env.mqttBrokerUrl) {
    logger.warn('MQTT is disabled; MQTT_BROKER_URL is not configured');
    return;
  }
  client = mqtt.connect(env.mqttBrokerUrl, {
    username: env.mqttUsername || undefined,
    password: env.mqttPassword || undefined,
    reconnectPeriod: 3000,
    connectTimeout: 10000
  });
  client.on('connect', () => {
    logger.info('Connected to MQTT broker');
    subscriber.subscribe(client);
  });
  client.on('error', (error) => logger.error('MQTT connection error', { message: error.message }));
  client.on('message', async (topic, payload) => {
    try {
      await subscriber.dispatch(topic.toString(), payload);
    } catch (error) {
      logger.error('MQTT message could not be processed', { topic: topic.toString(), message: error.message });
    }
  });
}

async function publish(topic, payload) {
  if (!client || !client.connected) {
    throw new AppError('MQTT broker is not connected; configure MQTT_BROKER_URL', 503, 'MQTT_UNAVAILABLE');
  }
  await new Promise((resolve, reject) =>
    client.publish(topic, JSON.stringify(payload), { qos: 1 }, (error) => error ? reject(error) : resolve()));
}

async function publishToTable(restaurantId, tableId, channel, payload) {
  return publisher.publish(client, restaurantId, tableId, channel, payload);
}

function stopMqtt() {
  if (client) client.end();
}

module.exports = { startMqtt, publish, publishToTable, stopMqtt };
