const TOPIC_PATTERN = /^restaurant\/([a-f\d]{24})\/table\/([a-f\d]{24})\/(occupancy|service-request|device-status|sensor-error)$/i;

function parse(topic) {
  const match = String(topic).match(TOPIC_PATTERN);
  if (!match) return null;
  return { restaurantId: match[1], tableId: match[2], eventType: match[3] };
}

function tableTopic(restaurantId, tableId, channel) {
  if (!/^[a-f\d]{24}$/i.test(String(restaurantId)) || !/^[a-f\d]{24}$/i.test(String(tableId))) {
    throw new TypeError('MQTT restaurant and table IDs must be MongoDB ObjectIds');
  }
  if (!['occupancy', 'service-request', 'device-status', 'sensor-error', 'command', 'display', 'led'].includes(channel)) {
    throw new TypeError('MQTT topic channel is not supported');
  }
  return `restaurant/${restaurantId}/table/${tableId}/${channel}`;
}

module.exports = { parse, tableTopic };
