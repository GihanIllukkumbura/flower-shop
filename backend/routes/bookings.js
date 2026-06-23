const router = require('express').Router();
const ctrl = require('../controllers/bookingController');
const { authenticate, isSeller } = require('../middleware/auth');
// POST /api/bookings — public (no auth needed to submit a consultation request)
router.post('/', ctrl.create);
router.get('/my-bookings', authenticate, ctrl.getMyBookings);
router.get('/:id', ctrl.getById);
router.put('/:id', authenticate, isSeller, ctrl.update);
router.get('/', authenticate, isSeller, ctrl.getAll);
module.exports = router;
