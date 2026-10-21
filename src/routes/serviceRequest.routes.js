const express = require('express');
const controller = require('../controllers/serviceRequest.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const tableAccess = require('../middleware/tableAccess.middleware');
const validate = require('../middleware/validate.middleware');
const { Joi, objectId } = require('../validators/common.validator');
const schema = require('../validators/serviceRequest.validator');

const router = express.Router();
router.post('/tables/:tableId/service-requests', validate(Joi.object({ tableId: objectId.required() }), 'params'), tableAccess(), validate(schema.create), controller.create);
router.get('/service-requests', auth, role('manager', 'admin', 'waiter'), validate(schema.list, 'query'), controller.list);
router.patch('/service-requests/:requestId/acknowledge', auth, role('manager', 'admin', 'waiter'), validate(schema.id, 'params'), controller.acknowledge);
router.patch('/service-requests/:requestId/complete', auth, role('manager', 'admin', 'waiter'), validate(schema.id, 'params'), controller.complete);

module.exports = router;
