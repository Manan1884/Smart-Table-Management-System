const express = require('express');
const controller = require('../controllers/analytics.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const schema = require('../validators/analytics.validator');

const router = express.Router();
router.get('/analytics/response-times', auth, role('manager', 'admin'), validate(schema.range, 'query'), controller.responseTimes);
router.get('/analytics/occupancy', auth, role('manager', 'admin'), validate(schema.range, 'query'), controller.occupancy);
router.get('/analytics/orders', auth, role('manager', 'admin'), validate(schema.range, 'query'), controller.orders);
router.get('/analytics/peak-hours', auth, role('manager', 'admin'), validate(schema.range, 'query'), controller.peakHours);

module.exports = router;
