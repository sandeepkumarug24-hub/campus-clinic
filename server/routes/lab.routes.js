const express = require('express');
const router = express.Router();
const c = require('../controllers/lab.controller');
const { protect, requireRole } = require('../middleware/auth');
router.use(protect);
router.get('/', c.getReports);
router.post('/', requireRole('student', 'doctor'), c.requestTest);
router.patch('/:id', requireRole('admin', 'lab_worker'), c.updateReport);
module.exports = router;