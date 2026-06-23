const Product = require('../models/Product');

exports.getAll = async (req, res, next) => {
  try {
    const { category, occasion, search, minPrice, maxPrice } = req.query;
    const products = await Product.findAll({ category, occasion, search, minPrice, maxPrice });
    res.json({ products });
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  } catch (error) { next(error); }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Product.getCategories();
    res.json({ categories });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description, category, price, discount_price, stock_quantity, image_url, occasion, size, flower_types } = req.body;
    if (!name || !category || !price) return res.status(400).json({ error: 'Name, category, and price are required' });
    const product = await Product.create({ name, description, category, price, discount_price, stock_quantity, image_url, occasion, size, flower_types, seller_id: req.user?.id });
    res.status(201).json({ message: 'Product created', product });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found' });
    const product = await Product.update(req.params.id, req.body);
    res.json({ message: 'Product updated', product });
  } catch (error) { next(error); }
};

exports.delete = async (req, res, next) => {
  try {
    await Product.delete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (error) { next(error); }
};
