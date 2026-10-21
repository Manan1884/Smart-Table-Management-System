const express = require('express');
const controller = require('../controllers/table.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const scope = require('../middleware/restaurant.middleware');
const tableAccess = require('../middleware/tableAccess.middleware');
const validate = require('../middleware/validate.middleware');
const { Joi, objectId } = require('../validators/common.validator');
const schema = require('../validators/table.validator');

const router = express.Router();
router.get('/restaurants/:restaurantId/tables', auth, validate(Joi.object({ restaurantId: objectId.required() }), 'params'), scope(), validate(schema.list, 'query'), controller.list);
router.post('/restaurants/:restaurantId/tables', auth, role('manager', 'admin'), validate(Joi.object({ restaurantId: objectId.required() }), 'params'), scope(), validate(schema.create), controller.create);
router.get('/tables/:tableId/status', validate(schema.id, 'params'), tableAccess(), controller.get);
router.patch('/tables/:tableId', auth, role('manager', 'admin'), validate(schema.id, 'params'), tableAccess(), validate(schema.update), controller.update);
router.post('/tables/:tableId/qr/regenerate', auth, role('manager', 'admin'), validate(schema.qr, 'params'), tableAccess(), controller.regenerateQr);

module.exports = router;
