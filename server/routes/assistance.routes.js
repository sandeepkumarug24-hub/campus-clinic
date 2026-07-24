const express = require('express');
const router = express.Router();
const c = require('../controllers/assistance.controller');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);
router.post('/', requireRole('student'), c.createRequest);
router.get('/', c.getRequests);
router.patch('/:id', requireRole('admin'), c.updateRequest);
module.exports = router;