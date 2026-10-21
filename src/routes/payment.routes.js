const express = require('express');
const controller = require('../controllers/payment.controller');
const optionalAuth = require('../middleware/optionalAuth.middleware');
const validate = require('../middleware/validate.middleware');
const schema = require('../validators/payment.validator');

const router = express.Router();
router.post('/orders/:orderId/payment/order', optionalAuth, validate(schema.orderId, 'params'), controller.createOrder);
router.post('/payments/verify', optionalAuth, validate(schema.verify), controller.verify);
router.post('/payments/webhook', controller.webhook);
router.get('/orders/:orderId/payment', optionalAuth, validate(schema.orderId, 'params'), controller.getForOrder);

module.exports = router;
