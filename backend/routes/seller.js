const router = require('express').Router();
const ctrl = require('../controllers/sellerController');
const { authenticate, isSeller } = require('../middleware/auth');

router.get('/dashboard', authenticate, isSeller, ctrl.dashboard);
router.get('/orders', authenticate, isSeller, ctrl.getOrders);
router.get('/products', authenticate, isSeller, ctrl.getProducts);

module.exports = router;
