const fs = require('fs');
const path = require('path');
const serverDir = '/Users/sandeepkumar/.gemini/antigravity/scratch/campus-clinic/server';

const files = {
  'models/MedicalRecord.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  diagnosis: { type: String, required: true },
  prescriptions: [{ medicine: String, dosage: String, instructions: String }],
  notes: String
}, { timestamps: true });
module.exports = mongoose.model('MedicalRecord', schema);`,

  'models/LabReport.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testName: { type: String, required: true },
  status: { type: String, enum: ['requested', 'processing', 'completed'], default: 'requested' },
  results: String,
  reportFileUrl: String
}, { timestamps: true });
module.exports = mongoose.model('LabReport', schema);`,

  'models/Message.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true }
}, { timestamps: true });
module.exports = mongoose.model('Message', schema);`,

  'controllers/medical.controller.js': `const MedicalRecord = require('../models/MedicalRecord');
exports.getRecords = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    const records = await MedicalRecord.find(query).populate('student doctor', 'name email').sort({ date: -1 });
    res.json(records);
  } catch(err) { res.status(500).json({message: err.message}); }
};
exports.createRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.create({ ...req.body, doctor: req.user._id });
    res.status(201).json(record);
  } catch(err) { res.status(500).json({message: err.message}); }
};`,

  'controllers/lab.controller.js': `const LabReport = require('../models/LabReport');
exports.getReports = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    const reports = await LabReport.find(query).populate('student', 'name').sort({ createdAt: -1 });
    res.json(reports);
  } catch(err) { res.status(500).json({message: err.message}); }
};
exports.requestTest = async (req, res) => {
  try {
    const report = await LabReport.create({ ...req.body, student: req.user._id });
    res.status(201).json(report);
  } catch(err) { res.status(500).json({message: err.message}); }
};
exports.updateReport = async (req, res) => {
  try {
    const report = await LabReport.findByIdAndUpdate(req.params.id, req.body, {new: true});
    res.json(report);
  } catch(err) { res.status(500).json({message: err.message}); }
};`,

  'routes/medical.routes.js': `const express = require('express');
const router = express.Router();
const c = require('../controllers/medical.controller');
const { protect, requireRole } = require('../middleware/auth');
router.use(protect);
router.get('/', c.getRecords);
router.post('/', requireRole('doctor'), c.createRecord);
module.exports = router;`,

  'routes/lab.routes.js': `const express = require('express');
const router = express.Router();
const c = require('../controllers/lab.controller');
const { protect, requireRole } = require('../middleware/auth');
router.use(protect);
router.get('/', c.getReports);
router.post('/', requireRole('student', 'doctor'), c.requestTest);
router.patch('/:id', requireRole('admin'), c.updateReport);
module.exports = router;`,

  'utils/socket.js': `const Notification = require('../models/Notification');
const Message = require('../models/Message');
let ioInstance;

exports.initSocket = (io) => {
  ioInstance = io;
  io.on('connection', socket => {
    socket.on('join', userId => { socket.join(userId); });
    
    // Chat Message
    socket.on('send_message', async (data) => {
      const msg = await Message.create({ sender: data.sender, receiver: data.receiver, text: data.text });
      io.to(data.receiver).emit('receive_message', msg);
    });

    // WebRTC Signaling
    socket.on('call_user', data => {
      io.to(data.userToCall).emit('call_incoming', { signal: data.signalData, from: data.from, name: data.name });
    });
    socket.on('answer_call', data => {
      io.to(data.to).emit('call_accepted', data.signal);
    });
  });
};

exports.sendNotification = async (userId, title, message, type, link) => {
  const notif = await Notification.create({ user: userId, title, message, type, link });
  if (ioInstance) ioInstance.to(userId.toString()).emit('notification', notif);
};`
};

for (const [file, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(serverDir, file), content);
}

// Update index.js to include new routes
const idxPath = path.join(serverDir, 'index.js');
let idx = fs.readFileSync(idxPath, 'utf8');
if (!idx.includes('medical.routes')) {
  idx = idx.replace("app.use('/api/admin', require('./routes/admin.routes'));", "app.use('/api/admin', require('./routes/admin.routes'));\napp.use('/api/medical', require('./routes/medical.routes'));\napp.use('/api/lab', require('./routes/lab.routes'));");
  fs.writeFileSync(idxPath, idx);
}

console.log('Backend upgraded.');
