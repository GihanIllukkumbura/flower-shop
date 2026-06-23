const Cart = require('../models/Cart');

exports.getCart = async (req, res, next) => {
  try {
    const items = await Cart.getByUserId(req.user.id);
    const total = items.reduce((sum, item) => sum + (Number(item.product?.discount_price || item.product?.price || 0) * item.quantity), 0);
    res.json({ items, total, count: items.reduce((s, i) => s + i.quantity, 0) });
  } catch (error) { next(error); }
};

exports.addItem = async (req, res, next) => {
  try {
    const { product_id, quantity, customization } = req.body;
    if (!product_id) return res.status(400).json({ error: 'Product ID required' });
    const item = await Cart.addItem(req.user.id, product_id, quantity || 1, customization);
    res.status(201).json({ message: 'Item added', item });
  } catch (error) { next(error); }
};

exports.updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) return res.status(400).json({ error: 'Quantity must be at least 1' });
    const item = await Cart.updateItem(req.params.itemId, quantity);
    res.json({ message: 'Cart updated', item });
  } catch (error) { next(error); }
};

exports.removeItem = async (req, res, next) => {
  try {
    await Cart.removeItem(req.params.itemId, req.user.id);
    res.json({ message: 'Item removed' });
  } catch (error) { next(error); }
};

exports.clearCart = async (req, res, next) => {
  try {
    await Cart.clearCart(req.user.id);
    res.json({ message: 'Cart cleared' });
  } catch (error) { next(error); }
};
