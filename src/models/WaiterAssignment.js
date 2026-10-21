const mongoose = require('mongoose');

const waiterAssignmentSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  waiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  active: { type: Boolean, default: true },
  assignedAt: { type: Date, default: Date.now },
  unassignedAt: { type: Date, default: null }
}, { timestamps: true });
waiterAssignmentSchema.index(
  { restaurantId: 1, tableId: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);

module.exports = mongoose.model('WaiterAssignment', waiterAssignmentSchema);
