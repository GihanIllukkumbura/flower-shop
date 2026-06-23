const Wishlist = require('../models/Wishlist');

exports.getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.getByUserId(req.user.id);
    res.json({ items });
  } catch (error) { next(error); }
};

exports.addItem = async (req, res, next) => {
  try {
    const { product_id } = req.body;
    if (!product_id) return res.status(400).json({ error: 'Product ID required' });
    const item = await Wishlist.addItem(req.user.id, product_id);
    res.status(201).json({ message: 'Added to wishlist', item });
  } catch (error) { next(error); }
};

exports.removeItem = async (req, res, next) => {
  try {
    await Wishlist.removeItem(req.user.id, req.params.productId);
    res.json({ message: 'Removed from wishlist' });
  } catch (error) { next(error); }
};
