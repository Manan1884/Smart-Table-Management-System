const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const requestId = require('./middleware/requestId.middleware');
const notFound = require('./middleware/notFound.middleware');
const errorHandler = require('./middleware/error.middleware');
const mountRoutes = require('./routes');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(requestId);
app.use(express.json({
  limit: '1mb',
  verify: (req, res, buffer) => { req.rawBody = Buffer.from(buffer); }
}));
mountRoutes(app);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
