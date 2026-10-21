const express = require('express');
const controller = require('../controllers/menu.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { Joi, objectId } = require('../validators/common.validator');
const schema = require('../validators/menu.validator');

const router = express.Router();
router.get('/restaurants/:restaurantId/menu', validate(Joi.object({ restaurantId: objectId.required() }), 'params'), controller.get);
router.post('/menu/categories', auth, role('manager', 'admin'), validate(schema.category), controller.createCategory);
router.post('/menu/items', auth, role('manager', 'admin'), validate(schema.item), controller.createItem);
router.patch('/menu/items/:itemId', auth, role('manager', 'admin'), validate(schema.id, 'params'), validate(schema.updateItem), controller.updateItem);

module.exports = router;
