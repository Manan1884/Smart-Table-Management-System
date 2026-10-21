const Table = require('../../models/Table');
const MenuItem = require('../../models/MenuItem');
const AnalyticsEvent = require('../../models/AnalyticsEvent');
const AppError = require('../../utils/AppError');
const orderRepository = require('../../repositories/order.repository');
const { estimateReadyAt } = require('./orderEstimate.service');
const orderSync = require('./orderSync.service');
const orderEvents = require('../../realtime/events/order.events');
const lifecycleService = require('../table/tableLifecycle.service');

async function getCart(table) {
  const cart = await orderRepository.findCart(table._id);
  return cart || { tableId: table._id, restaurantId: table.restaurantId, items: [] };
}

async function addCartItem(table, { menuItemId, quantity, notes }, user) {
  const menuItem = await MenuItem.findOne({ _id: menuItemId, restaurantId: table.restaurantId, available: true });
  if (!menuItem) throw new AppError('Available menu item was not found', 404, 'MENU_ITEM_NOT_FOUND');
  let cart = await orderRepository.findCart(table._id);
  if (!cart) cart = await orderRepository.createCart({ tableId: table._id, restaurantId: table.restaurantId, items: [] });
  const existing = cart.items.find((item) => String(item.menuItemId) === String(menuItem._id) && item.notes === (notes || ''));
  if (existing) existing.quantity += quantity;
  else cart.items.push({ menuItemId: menuItem._id, quantity, notes: notes || '' });
  cart.updatedBy = user?._id || null;
  return orderSync.saveCart(cart);
}

async function submitOrder(table, data, user) {
  const cart = await orderRepository.findCart(table._id, true);
  if (!cart || cart.items.length === 0) throw new AppError('Cart must contain at least one item', 400, 'EMPTY_CART');
  const items = cart.items.map((entry) => {
    const menuItem = entry.menuItemId;
    if (!menuItem || !menuItem.available) {
      throw new AppError('A menu item in the cart is no longer available', 409, 'MENU_ITEM_UNAVAILABLE');
    }
    return {
      menuItemId: menuItem._id,
      name: menuItem.name,
      quantity: entry.quantity,
      unitPrice: menuItem.price,
      notes: entry.notes
    };
  });
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 100) / 100;
  const order = await orderRepository.createOrderWithItems({
    restaurantId: table.restaurantId, tableId: table._id, createdBy: user?._id || null,
    items, subtotal, total: subtotal, notes: data.notes || '', estimatedReadyAt: estimateReadyAt(new Date(), items.length)
  });
  await orderSync.clearCart(cart);
  await lifecycleService.transition(table, 'order_placed');
  await AnalyticsEvent.create({
    restaurantId: table.restaurantId, tableId: table._id, type: 'order_created',
    metadata: { orderId: order._id, total: order.total }
  });
  orderEvents.created(table.restaurantId, order);
  return order;
}

async function getOrder(orderId) {
  const order = await orderRepository.getOrder(orderId);
  if (!order) throw new AppError('Order was not found', 404, 'ORDER_NOT_FOUND');
  return order;
}

async function updateStatus(orderId, restaurantId, status) {
  const order = await orderRepository.findOrder({ _id: orderId, restaurantId });
  if (!order) throw new AppError('Order was not found', 404, 'ORDER_NOT_FOUND');
  const allowed = {
    confirmed: ['preparing', 'cancelled'],
    preparing: ['ready', 'cancelled'],
    ready: ['served'],
    served: [],
    cancelled: []
  };
  if (!allowed[order.status].includes(status)) {
    throw new AppError(`Cannot change order from ${order.status} to ${status}`, 409, 'INVALID_ORDER_TRANSITION');
  }
  const table = await Table.findById(order.tableId);
  if (!table) throw new AppError('Order table was not found', 404, 'TABLE_NOT_FOUND');
  if (status === 'preparing') lifecycleService.assertTransition(table.status, 'food_preparing');
  if (status === 'ready') lifecycleService.assertTransition(table.status, 'food_served');
  if (status === 'cancelled') lifecycleService.assertTransition(table.status, 'available');
  if (status === 'preparing') await lifecycleService.transition(table, 'food_preparing');
  if (status === 'ready') await lifecycleService.transition(table, 'food_served');
  if (status === 'cancelled') await lifecycleService.transition(table, 'available');
  await orderRepository.updateOrderStatus(order, status);
  orderEvents.updated(restaurantId, order);
  return order;
}

module.exports = { getCart, addCartItem, submitOrder, getOrder, updateStatus };
