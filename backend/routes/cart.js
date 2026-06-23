const router = require('express').Router();
const ctrl = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');
router.get('/', authenticate, ctrl.getCart);
router.post('/', authenticate, ctrl.addItem);
router.put('/:itemId', authenticate, ctrl.updateItem);
router.delete('/:itemId', authenticate, ctrl.removeItem);
router.delete('/', authenticate, ctrl.clearCart);
module.exports = router;
