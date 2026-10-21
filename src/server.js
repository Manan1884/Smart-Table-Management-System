const http = require('http');
const app = require('./app');
const { env, assertRequiredEnv } = require('./config/env');
const { connectDatabase } = require('./config/database');
const { initializeSocket } = require('./config/socket');
const { startMqtt, stopMqtt } = require('./config/mqtt');
const logger = require('./config/logger');
const mongoose = require('mongoose');
const { startJobs, stopJobs } = require('./jobs');

async function start() {
  assertRequiredEnv();
  await connectDatabase();
  const server = http.createServer(app);
  initializeSocket(server);
  startMqtt();
  startJobs();
  server.listen(env.port, () => logger.info(`API listening on port ${env.port}`, { apiPrefix: env.apiPrefix }));

  const shutdown = (signal) => {
    logger.info(`Received ${signal}; shutting down`);
    stopMqtt();
    stopJobs();
    server.close(async (error) => {
      if (error) {
        logger.error('HTTP server shutdown failed', { message: error.message });
        process.exitCode = 1;
      }
      try {
        await mongoose.disconnect();
      } catch (disconnectError) {
        logger.error('MongoDB shutdown failed', { message: disconnectError.message });
        process.exitCode = 1;
      }
      if (process.exitCode !== 1) process.exitCode = 0;
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  return server;
}

if (require.main === module) {
  start().catch((error) => {
    logger.error('Server startup failed', { message: error.message });
    process.exitCode = 1;
  });
}

module.exports = { start };
