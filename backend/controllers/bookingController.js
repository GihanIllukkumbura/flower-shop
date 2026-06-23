const Booking = require('../models/Booking');

exports.create = async (req, res, next) => {
  try {
    const { name, email, phone, service, event_date, event_time, event_type, guest_count, budget_range, details } = req.body;
    if (!name || !email || !phone || !service || !event_date) return res.status(400).json({ error: 'Missing required fields' });
    const booking = await Booking.create({ user_id: req.user?.id, name, email, phone, service, event_date, event_time, event_type, guest_count, budget_range, details });
    res.status(201).json({ message: 'Booking created', booking });
  } catch (error) { next(error); }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.findByUserId(req.user.id);
    res.json({ bookings });
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking });
  } catch (error) { next(error); }
};

exports.getAll = async (req, res, next) => {
  try {
    const bookings = await Booking.findAll(req.query);
    res.json({ bookings });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const booking = await Booking.update(req.params.id, req.body);
    res.json({ message: 'Booking updated', booking });
  } catch (error) { next(error); }
};
