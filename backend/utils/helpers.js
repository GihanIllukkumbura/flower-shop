const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

exports.comparePassword = async (password, hash) => bcrypt.compare(password, hash);

exports.generateToken = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.generateId = () => uuidv4();

exports.calculateOrderTotal = (items) => {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity || 1)), 0);
  const deliveryCharge = items.length > 0 ? 750 : 0;
  return { subtotal, deliveryCharge, total: subtotal + deliveryCharge };
};
