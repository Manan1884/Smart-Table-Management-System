const AnalyticsEvent = require('../../models/AnalyticsEvent');
const analytics = require('./analytics.service');

module.exports = {
  summarize: (restaurantId, range) => analytics.occupancy(restaurantId, range),
  events: (restaurantId, range) => {
    const filter = { restaurantId, type: 'occupancy' };
    if (range?.from || range?.to) {
      filter.createdAt = {};
      if (range.from) filter.createdAt.$gte = new Date(range.from);
      if (range.to) filter.createdAt.$lte = new Date(range.to);
    }
    return AnalyticsEvent.find(filter).sort({ occurredAt: -1 }).limit(1000);
  }
};
