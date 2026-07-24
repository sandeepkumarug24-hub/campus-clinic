const express = require('express');
const router = express.Router();
const c = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.getNotifications);
router.patch('/:id/read', c.markAsRead);
module.exports = router;