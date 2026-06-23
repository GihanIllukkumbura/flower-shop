const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middleware/auth');
router.get('/dashboard', authenticate, isAdmin, ctrl.dashboard);
router.get('/users', authenticate, isAdmin, ctrl.getUsers);
router.put('/users/:id/role', authenticate, isAdmin, ctrl.updateUserRole);
router.get('/sellers', authenticate, isAdmin, ctrl.getSellers);
router.put('/sellers/:id/approve', authenticate, isAdmin, ctrl.approveSeller);
module.exports = router;
