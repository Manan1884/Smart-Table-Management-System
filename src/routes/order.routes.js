const express = require('express');
const controller = require('../controllers/order.controller');
const auth = require('../middleware/auth.middleware');
const optionalAuth = require('../middleware/optionalAuth.middleware');
const role = require('../middleware/role.middleware');
const tableAccess = require('../middleware/tableAccess.middleware');
const validate = require('../middleware/validate.middleware');
const { Joi, objectId } = require('../validators/common.validator');
const schema = require('../validators/order.validator');

const router = express.Router();
router.get('/tables/:tableId/cart', validate(schema.tableId, 'params'), tableAccess(), controller.getCart);
router.post('/tables/:tableId/cart/items', validate(schema.tableId, 'params'), tableAccess(), validate(schema.addCartItem), controller.addCartItem);
router.post('/tables/:tableId/orders', validate(schema.tableId, 'params'), tableAccess(), validate(schema.submit), controller.submit);
router.get('/orders/:orderId', optionalAuth, validate(schema.id, 'params'), controller.get);
router.patch('/orders/:orderId/status', auth, role('manager', 'admin', 'waiter'), validate(schema.id, 'params'), validate(schema.status), controller.updateStatus);

module.exports = router;
