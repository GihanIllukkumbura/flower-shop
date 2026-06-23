const { supabase } = require('../config/supabase');
const User = require('../models/User');
const Order = require('../models/Order');
const Booking = require('../models/Booking');
const Product = require('../models/Product');

exports.dashboard = async (req, res, next) => {
  try {
    const [users, orders, bookings, products] = await Promise.all([
      User.count(), Order.findAll(), Booking.findAll(), Product.findAll()
    ]);
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_price || 0), 0);
    res.json({
      stats: {
        totalUsers: users, totalOrders: orders.length, totalBookings: bookings.length,
        totalProducts: products.length, totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        pendingOrders: orders.filter(o => o.status === 'New').length,
        pendingBookings: bookings.filter(b => b.status === 'New').length
      },
      recentOrders: orders.slice(0, 5), recentBookings: bookings.slice(0, 5)
    });
  } catch (error) { next(error); }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.listAll();
    res.json({ users });
  } catch (error) { next(error); }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'seller', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Prevent locking out the last admin account accidentally (basic guard: don't demote yourself)
    if (req.user?.id === req.params.id && role !== 'admin') {
      return res.status(400).json({ error: 'You cannot change your own admin role' });
    }

    // Roles are mutually exclusive in the UI, so keep flags consistent.
    const updates = {
      is_admin: role === 'admin',
      is_seller: role === 'seller',
      seller_approval_status: role === 'seller' ? 'approved' : null,
    };

    try {
      const user = await User.update(req.params.id, updates);
      return res.json({ message: 'Role updated', user });
    } catch (error) {
      if (error?.code === '42703') {
        return res.status(500).json({
          error: 'Database is missing required columns. Run backend/migration.sql in Supabase SQL Editor (is_seller, seller_approval_status).',
        });
      }
      throw error;
    }
  } catch (error) { next(error); }
};

exports.getSellers = async (req, res, next) => {
  try {
    const users = await User.listAll();
    res.json({ sellers: users.filter(u => u.is_seller || u.seller_approval_status) });
  } catch (error) { next(error); }
};

exports.approveSeller = async (req, res, next) => {
  try {
    try {
      const user = await User.update(req.params.id, { is_seller: true, seller_approval_status: 'approved' });
      return res.json({ message: 'Seller approved', user });
    } catch (error) {
      if (error?.code === '42703') {
        return res.status(500).json({
          error: 'Database is missing required columns. Run backend/migration.sql in Supabase SQL Editor (is_seller, seller_approval_status).',
        });
      }
      throw error;
    }
  } catch (error) { next(error); }
};
