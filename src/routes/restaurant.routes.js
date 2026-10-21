const express = require('express');
const controller = require('../controllers/restaurant.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const scope = require('../middleware/restaurant.middleware');
const validate = require('../middleware/validate.middleware');
const { objectId, Joi } = require('../validators/common.validator');
const schema = require('../validators/restaurant.validator');

const router = express.Router();
router.get('/restaurants/:restaurantId', auth, validate(Joi.object({ restaurantId: objectId.required() }), 'params'), scope(), controller.get);
router.patch('/restaurants/:restaurantId', auth, role('manager', 'admin'), validate(Joi.object({ restaurantId: objectId.required() }), 'params'), scope(), validate(schema.update), controller.update);

module.exports = router;
