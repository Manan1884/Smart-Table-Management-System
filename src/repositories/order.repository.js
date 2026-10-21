const Cart = require('../models/Cart');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');

module.exports = {
  findCart: (tableId, populate = false) => {
    const query = Cart.findOne({ tableId });
    return populate ? query.populate('items.menuItemId') : query.populate('items.menuItemId', 'name price available categoryId');
  },
  createCart: (data) => Cart.create(data),
  saveCart: (cart) => cart.save(),
  deleteCart: (id) => Cart.deleteOne({ _id: id }),
  createOrder: (data) => Order.create(data),
  createOrderWithItems: async (data) => {
    const session = await Order.startSession();
    let order;
    try {
      await session.withTransaction(async () => {
        [order] = await Order.create([data], { session });
        await OrderItem.insertMany(data.items.map((item) => ({
          restaurantId: data.restaurantId,
          orderId: order._id,
          ...item
        })), { session });
      });
    } finally {
      await session.endSession();
    }
    return order;
  },
  findOrder: (filter) => Order.findOne(filter),
  getOrder: (id) => Order.findById(id).populate('tableId', 'number zone'),
  aggregate: (pipeline) => Order.aggregate(pipeline),
  updateOrderStatus: (order, status) => {
    order.status = status;
    return order.save();
  }
};
