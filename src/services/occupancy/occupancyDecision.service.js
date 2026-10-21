function decide({ occupied, confidence, sensorType, timestamp } = {}) {
  if (typeof occupied !== 'boolean') throw new TypeError('Occupancy event must include a boolean occupied value');
  if (confidence !== undefined && (typeof confidence !== 'number' || confidence < 0 || confidence > 1)) {
    throw new TypeError('Occupancy confidence must be a number between 0 and 1');
  }
  const occurredAt = timestamp ? new Date(timestamp) : new Date();
  if (Number.isNaN(occurredAt.getTime())) throw new TypeError('Occupancy timestamp must be a valid date');
  return {
    occupied,
    confidence: confidence ?? null,
    sensorType: typeof sensorType === 'string' ? sensorType : 'unknown',
    occurredAt,
    requiresReview: confidence !== undefined && confidence < 0.5
  };
}

module.exports = { decide };
