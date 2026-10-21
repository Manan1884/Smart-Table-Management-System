module.exports = Object.freeze({
  roles: Object.freeze(['admin', 'manager', 'waiter']),
  tableStatuses: Object.freeze([
    'available', 'occupied', 'reserved', 'order_placed', 'food_preparing',
    'food_served', 'bill_requested', 'payment_completed', 'cleaning_required'
  ]),
  orderStatuses: Object.freeze(['confirmed', 'preparing', 'ready', 'served', 'cancelled']),
  serviceRequestStatuses: Object.freeze(['open', 'acknowledged', 'completed'])
});
