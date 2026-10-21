const express = require('express');
const controller = require('../controllers/device.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const schema = require('../validators/device.validator');

const router = express.Router();
router.post('/devices/register', auth, role('manager', 'admin'), validate(schema.register), controller.register);
router.get('/devices', auth, role('manager', 'admin'), validate(schema.list, 'query'), controller.list);
router.get('/devices/:deviceId', auth, role('manager', 'admin'), validate(schema.id, 'params'), controller.get);
router.post('/devices/:deviceId/command', auth, role('manager', 'admin'), validate(schema.id, 'params'), validate(schema.command), controller.command);

module.exports = router;
