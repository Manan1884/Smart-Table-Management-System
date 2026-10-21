const Cart = require('../../models/Cart');
const { emitToRestaurant } = require('../../config/socket');

async function saveCart(cart) {
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.menuItemId', 'name price available categoryId');
  emitToRestaurant(cart.restaurantId, 'cart.updated', populated);
  return populated;
}

async function clearCart(cart) {
  await Cart.deleteOne({ _id: cart._id });
  emitToRestaurant(cart.restaurantId, 'cart.cleared', { tableId: cart.tableId });
}

module.exports = { saveCart, clearCart };
