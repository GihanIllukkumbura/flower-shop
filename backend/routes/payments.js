const router = require('express').Router();
const ctrl = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
router.post('/:orderId/advance', authenticate, ctrl.recordAdvance);
router.get('/:orderId/advances', authenticate, ctrl.getByOrder);
module.exports = router;
