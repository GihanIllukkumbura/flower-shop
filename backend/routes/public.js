const router = require('express').Router();
const orderCtrl = require('../controllers/orderController');
const productCtrl = require('../controllers/productController');
const bookingCtrl = require('../controllers/bookingController');
const reviewCtrl = require('../controllers/reviewController');

// Public product listing
router.get('/products', productCtrl.getAll);
router.get('/products/categories', productCtrl.getCategories);
router.get('/products/:id', productCtrl.getById);
router.get('/reviews/product/:productId', reviewCtrl.getByProduct);

// Guest checkout
router.post('/orders', orderCtrl.createGuest);

// Public booking (consultation requests)
router.post('/bookings', bookingCtrl.create);

module.exports = router;
