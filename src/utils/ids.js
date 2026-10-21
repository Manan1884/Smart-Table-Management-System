const crypto = require('crypto');

module.exports = {
  randomToken: () => crypto.randomBytes(24).toString('hex'),
  hashToken: (token) => crypto.createHash('sha256').update(token).digest('hex'),
  isObjectId: (value) => /^[a-f\d]{24}$/i.test(String(value))
};
