const express = require('express');
const router = express.Router();
const { joinQueue, getQueue, acceptRequest } = require('../controllers/queue.controller');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);
router.post('/', requireRole('student'), joinQueue);
router.get('/', getQueue);
router.patch('/:id/accept', requireRole('doctor'), acceptRequest);

module.exports = router;
