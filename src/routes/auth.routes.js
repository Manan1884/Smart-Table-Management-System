const express = require('express');
const controller = require('../controllers/auth.controller');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimit.middleware');
const schema = require('../validators/auth.validator');

const router = express.Router();
router.post('/register', authLimiter, validate(schema.register), controller.register);
router.post('/login', authLimiter, validate(schema.login), controller.login);
router.post('/refresh', validate(schema.refresh), controller.refresh);
router.post('/logout', auth, controller.logout);
router.get('/me', auth, controller.me);

module.exports = router;
