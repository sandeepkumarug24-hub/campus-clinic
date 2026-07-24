const Appointment = require('../models/Appointment');
const Availability = require('../models/Availability');
const User = require('../models/User');
const { sendNotification } = require('../utils/socket');
const { sendMail, appointmentStatusEmail } = require('../utils/mailer');

exports.createAppointment = async (req, res) => {
  try {
    const { doctor, date, timeSlot, symptoms } = req.body;
    const existing = await Appointment.findOne({ doctor, date, timeSlot, status: { $in: ['pending', 'approved'] } });
    if (existing) return res.status(400).json({ message: 'Slot taken' });
    
    const appt = await Appointment.create({ student: req.user._id, doctor, date, timeSlot, symptoms });
    await sendNotification(doctor, 'New Appointment Request', `${req.user.name} requested an appointment on ${new Date(date).toLocaleDateString()} at ${timeSlot}`, 'appointment');
    res.status(201).json(appt);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    if (req.query.status) query.status = req.query.status;
    
    const appts = await Appointment.find(query)
      .populate('student', 'name email studentId')
      .populate('doctor', 'name department')
      .sort({ date: -1 });
    res.json(appts);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id).populate('student').populate('doctor');
    if (!appt) return res.status(404).json({ message: 'Not found' });
    
    appt.status = req.body.status;
    if (req.body.notes) appt.notes = req.body.notes;
    if (req.body.rejectionReason) appt.rejectionReason = req.body.rejectionReason;
    await appt.save();
    
    await sendNotification(appt.student._id, 'Appointment Update', `Your appointment was ${appt.status}`, 'appointment');
    const emailData = appointmentStatusEmail(appt.student.name, appt.doctor.name, appt.status, appt.date, appt.timeSlot);
    sendMail({ to: appt.student.email, subject: emailData.subject, html: emailData.html });
    
    res.json(appt);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt || appt.student.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Unauthorized' });
    appt.status = 'cancelled';
    await appt.save();
    await sendNotification(appt.doctor, 'Appointment Cancelled', 'A student cancelled their appointment', 'appointment');
    res.json(appt);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const avail = await Availability.findOne({ doctor: doctorId, date });
    if (!avail) return res.json([]);
    const booked = await Appointment.find({ doctor: doctorId, date, status: { $in: ['pending','approved'] } });
    const bookedSlots = booked.map(b => b.timeSlot);
    res.json(avail.timeSlots.filter(s => !bookedSlots.includes(s)));
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};