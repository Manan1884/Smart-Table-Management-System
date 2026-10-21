const constants = require('../../utils/constants');

function estimateReadyAt(createdAt = new Date(), itemCount = 1) {
  const minutes = constants.orderEstimateMinutes + Math.max(0, itemCount - 1) * 3;
  return new Date(new Date(createdAt).getTime() + minutes * 60 * 1000);
}

module.exports = { estimateReadyAt };
