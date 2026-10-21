const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

module.exports = {
  hash: (password) => bcrypt.hash(password, SALT_ROUNDS),
  verify: (password, hash) => bcrypt.compare(password, hash)
};
