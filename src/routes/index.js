const express = require('express');
const { env } = require('../config/env');

const router = express.Router();
router.use('/auth', require('./auth.routes'));
router.use('/', require('./restaurant.routes'));
router.use('/', require('./table.routes'));
router.use('/', require('./occupancy.routes'));
router.use('/', require('./menu.routes'));
router.use('/', require('./order.routes'));
router.use('/', require('./waiter.routes'));
router.use('/', require('./serviceRequest.routes'));
router.use('/', require('./payment.routes'));
router.use('/', require('./dashboard.routes'));
router.use('/', require('./analytics.routes'));
router.use('/', require('./ai.routes'));
router.use('/', require('./device.routes'));
router.use('/', require('./health.routes'));

module.exports = (app) => app.use(env.apiPrefix, router);
