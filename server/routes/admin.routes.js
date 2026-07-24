const express = require('express');
const router = express.Router();
const c = require('../controllers/admin.controller');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect, requireRole('admin'));
router.get('/dashboard', c.getDashboardStats);
router.get('/users', c.getUsers);
router.post('/users', c.createUser);
router.put('/users/:id', c.updateUser);
router.delete('/users/:id', c.deleteUser);
router.post('/availability', c.setAvailability);
router.get('/availability', c.getAvailabilities);
router.delete('/availability/:id', c.deleteAvailability);
module.exports = router;