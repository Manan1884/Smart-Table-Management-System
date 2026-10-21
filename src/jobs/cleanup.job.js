const Cart = require('../models/Cart');
const logger = require('../config/logger');

const CART_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

async function run(now = new Date()) {
  const cutoff = new Date(now.getTime() - CART_RETENTION_MS);
  const result = await Cart.deleteMany({ updatedAt: { $lt: cutoff } });
  if (result.deletedCount) logger.info('Expired abandoned carts removed', { count: result.deletedCount });
  return result.deletedCount;
}

module.exports = { run };
