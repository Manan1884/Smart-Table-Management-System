const express = require('express');
const mongoose = require('mongoose');
const { success } = require('../utils/apiResponse');

const router = express.Router();
router.get('/health', (req, res) =>
  success(res, req.requestId, 'Service health', { status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
router.get('/health/ready', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  return res.status(ready ? 200 : 503).json({
    success: ready, message: ready ? 'Service is ready' : 'MongoDB is not connected',
    data: { database: ready ? 'connected' : 'disconnected' }, requestId: req.requestId
  });
});

module.exports = router;
