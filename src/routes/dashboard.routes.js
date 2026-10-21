const express = require('express');
const controller = require('../controllers/dashboard.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');

const router = express.Router();
router.get('/dashboard/overview', auth, role('manager', 'admin'), controller.overview);
router.get('/dashboard/tables/live', auth, role('manager', 'admin', 'waiter'), controller.liveTables);

module.exports = router;
