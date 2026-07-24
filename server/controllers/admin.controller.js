const User = require('../models/User');
const Appointment = require('../models/Appointment');
const AssistanceRequest = require('../models/AssistanceRequest');
const Availability = require('../models/Availability');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const openRequests = await AssistanceRequest.countDocuments({ status: 'open' });
    const resolvedRequests = await AssistanceRequest.countDocuments({ status: 'resolved' });
    const recentAppointments = await Appointment.find().sort({ createdAt: -1 }).limit(5).populate('student doctor', 'name');
    
    res.json({ totalStudents, totalDoctors, totalAppointments, pendingAppointments, openRequests, resolvedRequests, recentAppointments });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    let q = {};
    if (req.query.role) q.role = req.query.role;
    const users = await User.find(q).select('-password');
    res.json(users);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    if (req.body.password) delete req.body.password; // use another route for pass changes
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    res.json(user);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.setAvailability = async (req, res) => {
  try {
    const { doctor, date, timeSlots } = req.body;
    let avail = await Availability.findOne({ doctor, date });
    if (avail) {
      avail.timeSlots = timeSlots;
      await avail.save();
    } else {
      avail = await Availability.create({ doctor, date, timeSlots });
    }
    res.json(avail);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAvailabilities = async (req, res) => {
  try {
    const avails = await Availability.find().populate('doctor', 'name email');
    res.json(avails);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteAvailability = async (req, res) => {
  try {
    await Availability.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};