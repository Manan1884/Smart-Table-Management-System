function dateRange(from, to, now = new Date()) {
  const end = to ? new Date(to) : now;
  const start = from ? new Date(from) : new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    throw new RangeError('Date range must contain valid dates with from earlier than or equal to to');
  }
  return { from: start, to: end };
}

function elapsedMilliseconds(start, end = new Date()) {
  return Math.max(0, end.getTime() - new Date(start).getTime());
}

module.exports = { dateRange, elapsedMilliseconds };
