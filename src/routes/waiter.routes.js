const express = require('express');
const controller = require('../controllers/waiter.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const scope = require('../middleware/restaurant.middleware');
const validate = require('../middleware/validate.middleware');
const { Joi, objectId } = require('../validators/common.validator');
const schema = require('../validators/auth.validator');

const router = express.Router();
router.get('/restaurants/:restaurantId/waiters', auth, role('manager', 'admin'), validate(Joi.object({ restaurantId: objectId.required() }), 'params'), scope(), controller.list);
router.post('/restaurants/:restaurantId/waiters', auth, role('manager', 'admin'), validate(Joi.object({ restaurantId: objectId.required() }), 'params'), scope(), validate(schema.createWaiter), controller.create);
router.post('/waiters/:waiterId/assignments', auth, role('manager', 'admin'), validate(Joi.object({ waiterId: objectId.required() }), 'params'), validate(Joi.object({ tableId: objectId.required() })), controller.assign);
router.get('/waiters/:waiterId/requests', auth, role('manager', 'admin', 'waiter'), validate(Joi.object({ waiterId: objectId.required() }), 'params'), controller.requests);

module.exports = router;
