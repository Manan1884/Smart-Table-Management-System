const express = require('express');
const controller = require('../controllers/occupancy.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const tableAccess = require('../middleware/tableAccess.middleware');
const validate = require('../middleware/validate.middleware');
const schema = require('../validators/table.validator');

const router = express.Router();
router.post('/tables/:tableId/occupancy', auth, role('manager', 'admin', 'waiter'), validate(schema.id, 'params'), tableAccess(), validate(schema.occupancy), controller.update);

module.exports = router;
