const express = require('express');
const controller = require('../controllers/ai.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const schema = require('../validators/analytics.validator');

const router = express.Router();
router.post('/ai/ask', auth, role('manager', 'admin'), validate(schema.ask), controller.ask);
router.get('/ai/insights', auth, role('manager', 'admin'), controller.insights);

module.exports = router;
