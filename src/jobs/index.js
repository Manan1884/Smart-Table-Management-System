const logger = require('../config/logger');
const cleanup = require('./cleanup.job');
const analytics = require('./analytics.job');
const aiInsights = require('./aiInsights.job');
const staleRequests = require('./staleRequest.job');
const { env } = require('../config/env');

const timers = [];

function schedule(name, intervalMs, job, initialDelayMs = intervalMs) {
  const execute = async () => {
    try {
      await job.run();
    } catch (error) {
      logger.error(`Scheduled job ${name} failed`, { message: error.message });
    }
  };
  const initial = setTimeout(() => {
    execute();
    const timer = setInterval(execute, intervalMs);
    timer.unref();
    timers.push(timer);
  }, initialDelayMs);
  initial.unref();
  timers.push(initial);
}

function startJobs() {
  if (!env.jobsEnabled) {
    logger.info('Background jobs disabled by JOBS_ENABLED=false');
    return;
  }
  schedule('stale-service-requests', 60 * 1000, staleRequests, 15 * 1000);
  schedule('abandoned-cart-cleanup', 24 * 60 * 60 * 1000, cleanup);
  schedule('daily-analytics', 24 * 60 * 60 * 1000, analytics);
  schedule('daily-ai-insights', 24 * 60 * 60 * 1000, aiInsights);
  logger.info('Background jobs scheduled');
}

function stopJobs() {
  for (const timer of timers) {
    clearTimeout(timer);
    clearInterval(timer);
  }
  timers.length = 0;
}

module.exports = { startJobs, stopJobs };
