const express = require('express');
const router = express.Router();
const c = require('../controllers/appointment.controller');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);
router.get('/availability', c.getAvailability);
router.post('/', requireRole('student'), c.createAppointment);
router.get('/', c.getAppointments);
router.patch('/:id/status', requireRole('doctor', 'admin'), c.updateAppointmentStatus);
router.patch('/:id/cancel', requireRole('student'), c.cancelAppointment);
module.exports = router;