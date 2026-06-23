const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { calculateOrderTotal } = require('../utils/helpers');

exports.create = async (req, res, next) => {
  try {
    const { customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_date, delivery_time, special_instructions, payment_method, items } = req.body;
    if (!customer_name || !customer_email || !delivery_address || !delivery_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    let orderItems = items;
    if (!orderItems || orderItems.length === 0) {
      const cartItems = await Cart.getByUserId(req.user.id);
      if (cartItems.length === 0) return res.status(400).json({ error: 'Cart is empty' });
      orderItems = cartItems.map(item => ({ product_id: item.product_id, product_name: item.product?.name, price: item.product?.discount_price || item.product?.price, quantity: item.quantity }));
    }
    const { total } = calculateOrderTotal(orderItems);
    const order = await Order.create({ customer_id: req.user.id, customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_date, delivery_time, special_instructions, total_price: total, payment_method, items: orderItems });
    await Cart.clearCart(req.user.id);
    res.status(201).json({ message: 'Order created', order });
  } catch (error) { next(error); }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.findByCustomerId(req.user.id);
    res.json({ orders });
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ order });
  } catch (error) { next(error); }
};

exports.getAll = async (req, res, next) => {
  try {
    const orders = await Order.findAll(req.query);
    res.json({ orders });
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.updateStatus(req.params.id, status);
    res.json({ message: 'Order updated', order });
  } catch (error) { next(error); }
};

exports.cancel = async (req, res, next) => {
  try {
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Order not found' });
    if (existing.customer_id && existing.customer_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    if (['Delivered', 'Cancelled'].includes(existing.status)) {
      return res.status(400).json({ error: `Order already ${existing.status.toLowerCase()}` });
    }
    const order = await Order.updateStatus(req.params.id, 'Cancelled');
    res.json({ message: 'Order cancelled', order });
  } catch (error) { next(error); }
};

exports.createGuest = async (req, res, next) => {
  try {
    const { customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_date, delivery_time, special_instructions, payment_method, items } = req.body;
    if (!customer_name || !customer_email || !delivery_address || !delivery_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must have at least one item' });
    }
    const { total } = calculateOrderTotal(items);
    const order = await Order.create({
      customer_id: null, customer_name, customer_email, customer_phone,
      delivery_address, delivery_city, delivery_date, delivery_time,
      special_instructions, total_price: total, payment_method, items
    });
    res.status(201).json({ message: 'Order created', order });
  } catch (error) { next(error); }
};
