const Review = require('../models/Review');

exports.create = async (req, res, next) => {
  try {
    const { product_id, rating, review_text } = req.body;
    if (!product_id || !rating) return res.status(400).json({ error: 'Product and rating required' });
    const review = await Review.create({ product_id, user_id: req.user.id, rating, review_text });
    res.status(201).json({ message: 'Review created', review });
  } catch (error) { next(error); }
};

exports.getByProduct = async (req, res, next) => {
  try {
    const reviews = await Review.findByProductId(req.params.productId);
    res.json({ reviews });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const review = await Review.update(req.params.id, req.body);
    res.json({ message: 'Review updated', review });
  } catch (error) { next(error); }
};

exports.delete = async (req, res, next) => {
  try {
    await Review.delete(req.params.id, req.user.id);
    res.json({ message: 'Review deleted' });
  } catch (error) { next(error); }
};
