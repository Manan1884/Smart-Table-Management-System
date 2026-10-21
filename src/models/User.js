const mongoose = require('mongoose');
const passwordService = require('../services/auth/password.service');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'manager', 'waiter'], default: 'manager' },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  isActive: { type: Boolean, default: true },
  tokenVersion: { type: Number, default: 0 }
}, { timestamps: true });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await passwordService.hash(this.passwordHash);
});
userSchema.methods.verifyPassword = function verifyPassword(password) {
  return passwordService.verify(password, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
