const Product = require('../models/Product');
const Order = require('../models/Order');
const Booking = require('../models/Booking');

exports.dashboard = async (req, res, next) => {
  try {
    const sellerId = req.user.id;
    const [allOrders, allBookings, products] = await Promise.all([
      Order.findAll(),
      Booking.findAll(),
      Product.findAll()
    ]);

    // Filter products by seller_id if column exists
    const sellerProducts = products.filter(p => !p.seller_id || p.seller_id === sellerId);
    const sellerProductIds = sellerProducts.map(p => p.id);

    // Filter orders that contain seller's products
    const sellerOrders = allOrders.filter(o => {
      if (!o.order_items) return false;
      return o.order_items.some(i => sellerProductIds.includes(i.product_id));
    });

    const totalRevenue = sellerOrders.reduce((sum, o) => sum + Number(o.total_price || 0), 0);

    res.json({
      stats: {
        totalProducts: sellerProducts.length,
        totalOrders: sellerOrders.length,
        totalBookings: allBookings.length,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        pendingOrders: sellerOrders.filter(o => o.status === 'New' || o.status === 'Preparing').length,
        pendingBookings: allBookings.filter(b => b.status === 'New').length
      },
      recentOrders: sellerOrders.slice(0, 5),
      recentBookings: allBookings.slice(0, 5)
    });
  } catch (error) { next(error); }
};

exports.getOrders = async (req, res, next) => {
  try {
    const sellerId = req.user.id;
    const products = await Product.findAll();
    const sellerProductIds = products.filter(p => !p.seller_id || p.seller_id === sellerId).map(p => p.id);
    const orders = await Order.findAll(req.query);
    const filtered = orders.filter(o => {
      if (!o.order_items) return false;
      return o.order_items.some(i => sellerProductIds.includes(i.product_id));
    });
    res.json({ orders: filtered });
  } catch (error) { next(error); }
};

exports.getProducts = async (req, res, next) => {
  try {
    const products = await Product.findAll();
    // If seller_id column exists, filter by it; otherwise show all products
    const filtered = products.filter(p => !p.seller_id || p.seller_id === req.user.id);
    res.json({ products: filtered });
  } catch (error) { next(error); }
};
