const router = require('express').Router();
const ctrl = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
router.post('/', authenticate, ctrl.create);
router.get('/product/:productId', ctrl.getByProduct);
router.put('/:id', authenticate, ctrl.update);
router.delete('/:id', authenticate, ctrl.delete);
module.exports = router;
