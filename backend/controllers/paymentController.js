const Payment = require('../models/Payment');
const Order = require('../models/Order');

exports.recordAdvance = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { amount, payment_method, transaction_id } = req.body;
    if (!amount || Number(amount) <= 0) return res.status(400).json({ error: 'Invalid amount' });
    const payment = await Payment.create({ order_id: orderId, user_id: req.user.id, amount, payment_method: payment_method || 'Advance', transaction_id, status: 'Completed' });
    await Order.updateStatus(orderId, 'Partial');
    res.status(201).json({ message: 'Payment recorded', payment });
  } catch (error) { next(error); }
};

exports.getByOrder = async (req, res, next) => {
  try {
    const payments = await Payment.findByOrderId(req.params.orderId);
    res.json({ payments });
  } catch (error) { next(error); }
};
