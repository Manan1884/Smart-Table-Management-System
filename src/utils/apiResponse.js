function success(res, requestId, message, data, status = 200) {
  return res.status(status).json({ success: true, message, data, requestId });
}

module.exports = { success };
