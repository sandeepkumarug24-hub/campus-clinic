const express = require('express');
const router = express.Router();
const c = require('../controllers/medical.controller');
const { protect, requireRole } = require('../middleware/auth');
router.use(protect);
router.get('/', c.getRecords);
router.post('/', requireRole('doctor'), c.createRecord);
module.exports = router;