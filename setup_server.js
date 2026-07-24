const fs = require('fs');
const path = require('path');

const baseDir = '/Users/sandeepkumar/.gemini/antigravity/scratch/campus-clinic';
const serverDir = path.join(baseDir, 'server');
const clientDir = path.join(baseDir, 'client');

// Make sure directories exist
const dirs = [
  serverDir,
  path.join(serverDir, 'models'),
  path.join(serverDir, 'routes'),
  path.join(serverDir, 'controllers'),
  path.join(serverDir, 'middleware'),
  path.join(serverDir, 'utils'),
  clientDir,
  path.join(clientDir, 'src', 'components'),
  path.join(clientDir, 'src', 'pages', 'auth'),
  path.join(clientDir, 'src', 'pages', 'student'),
  path.join(clientDir, 'src', 'pages', 'doctor'),
  path.join(clientDir, 'src', 'pages', 'admin'),
  path.join(clientDir, 'src', 'context'),
  path.join(clientDir, 'src', 'api')
];

dirs.forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

// SERVER FILES
const serverFiles = {
  'package.json': `{
  "name": "campus-clinic-server",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "seed": "node seed.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.0",
    "mongoose": "^7.6.3",
    "nodemailer": "^6.9.7",
    "socket.io": "^4.6.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}`,
  '.env': `MONGO_URI=mongodb+srv://ksandeep17365_db_user:jobportal@job-portal.75hxcju.mongodb.net/clinic?retryWrites=true&w=majority&appName=job-portal
JWT_SECRET=campus_clinic_super_secret_jwt_2025
PORT=5000
CLIENT_URL=http://localhost:5173
EMAIL_USER=ksandeep17365@gmail.com
EMAIL_PASS=xpbr btna xxwb ttzf
EMAIL_FROM=Campus Clinic <ksandeep17365@gmail.com>`,
  'index.js': `require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { initSocket } = require('./utils/socket');

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, methods: ["GET", "POST"] }
});
initSocket(io);

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/appointments', require('./routes/appointment.routes'));
app.use('/api/assistance', require('./routes/assistance.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () => console.log('Server running on port ' + (process.env.PORT || 5000)));
  })
  .catch(err => console.error(err));
`,
  'models/User.js': `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'doctor', 'admin'], default: 'student' },
  studentId: String,
  department: String,
  specialization: String,
  phone: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return await bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);`,
  'models/Appointment.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, enum: ['pending','approved','rejected','completed','cancelled'], default: 'pending' },
  symptoms: String,
  notes: String,
  rejectionReason: String
}, { timestamps: true });
module.exports = mongoose.model('Appointment', schema);`,
  'models/AssistanceRequest.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
  status: { type: String, enum: ['open','in-progress','resolved','closed'], default: 'open' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  response: String
}, { timestamps: true });
module.exports = mongoose.model('AssistanceRequest', schema);`,
  'models/Notification.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['appointment','assistance','system','general'], default: 'general' },
  read: { type: Boolean, default: false },
  link: String
}, { timestamps: true });
module.exports = mongoose.model('Notification', schema);`,
  'models/Availability.js': `const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  timeSlots: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
schema.index({ doctor: 1, date: 1 }, { unique: true });
module.exports = mongoose.model('Availability', schema);`,
  'middleware/auth.js': `const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user || !req.user.isActive) return res.status(401).json({ message: 'User not found or inactive' });
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token failed' });
  }
};

exports.requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Not authorized for this role' });
  }
  next();
};`,
  'utils/socket.js': `const Notification = require('../models/Notification');
let ioInstance;

exports.initSocket = (io) => {
  ioInstance = io;
  io.on('connection', socket => {
    socket.on('join', userId => {
      socket.join(userId);
    });
  });
};

exports.sendNotification = async (userId, title, message, type, link) => {
  const notif = await Notification.create({ user: userId, title, message, type, link });
  if (ioInstance) {
    ioInstance.to(userId.toString()).emit('notification', notif);
  }
};`,
  'utils/mailer.js': `const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

exports.sendMail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
    console.log('Email sent:', info.messageId);
  } catch (err) {
    console.error('Email error:', err);
  }
};

exports.appointmentStatusEmail = (studentName, doctorName, status, date, timeSlot) => {
  let color = status === 'approved' ? 'green' : status === 'rejected' ? 'red' : 'orange';
  return {
    subject: \`Appointment \${status.toUpperCase()} - Campus Clinic\`,
    html: \`<h2 style="color:\${color}">Your appointment was \${status}</h2>
    <p>Hi \${studentName},</p>
    <p>Your appointment with \${doctorName} on \${new Date(date).toLocaleDateString()} at \${timeSlot} has been <strong>\${status}</strong>.</p>
    <p>Log in to your dashboard to view details.</p>\`
  };
};`,
  'controllers/auth.controller.js': `const User = require('../models/User');
const jwt = require('jsonwebtoken');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password, studentId, phone } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'Email exists' });
    user = await User.create({ name, email, password, studentId, phone, role: 'student' });
    const token = signToken(user._id);
    res.status(201).json({ user: { id: user._id, name, email, role: user.role }, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    if (!user.isActive) return res.status(401).json({ message: 'Account inactive' });
    const token = signToken(user._id);
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

exports.getDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor', isActive: true }).select('name department specialization');
    res.json(doctors);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};`,
  'controllers/appointment.controller.js': `const Appointment = require('../models/Appointment');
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
    await sendNotification(doctor, 'New Appointment Request', \`\${req.user.name} requested an appointment on \${new Date(date).toLocaleDateString()} at \${timeSlot}\`, 'appointment');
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
    
    await sendNotification(appt.student._id, 'Appointment Update', \`Your appointment was \${appt.status}\`, 'appointment');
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
};`,
  'controllers/assistance.controller.js': `const AssistanceRequest = require('../models/AssistanceRequest');
const User = require('../models/User');
const { sendNotification } = require('../utils/socket');

exports.createRequest = async (req, res) => {
  try {
    const { subject, description, priority } = req.body;
    const reqst = await AssistanceRequest.create({ student: req.user._id, subject, description, priority });
    
    const admins = await User.find({ role: 'admin' });
    admins.forEach(a => sendNotification(a._id, 'New Assistance Request', subject, 'assistance'));
    
    res.status(201).json(reqst);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRequests = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    const reqsts = await AssistanceRequest.find(query).populate('student', 'name email').sort({ createdAt: -1 });
    res.json(reqsts);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateRequest = async (req, res) => {
  try {
    const reqst = await AssistanceRequest.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('student');
    await sendNotification(reqst.student._id, 'Assistance Request Updated', \`Status is now \${reqst.status}\`, 'assistance');
    res.json(reqst);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};`,
  'controllers/admin.controller.js': `const User = require('../models/User');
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
};`,
  'controllers/notification.controller.js': `const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const notifs = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
    res.json({ notifications: notifs, unreadCount });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    if (req.params.id === 'all') {
      await Notification.updateMany({ user: req.user._id }, { read: true });
    } else {
      await Notification.findByIdAndUpdate(req.params.id, { read: true });
    }
    res.json({ message: 'Marked read' });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};`,
  'routes/auth.routes.js': `const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', protect, authController.getMe);
router.get('/doctors', protect, authController.getDoctors);

module.exports = router;`,
  'routes/appointment.routes.js': `const express = require('express');
const router = express.Router();
const c = require('../controllers/appointment.controller');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);
router.get('/availability', c.getAvailability);
router.post('/', requireRole('student'), c.createAppointment);
router.get('/', c.getAppointments);
router.patch('/:id/status', requireRole('doctor', 'admin'), c.updateAppointmentStatus);
router.patch('/:id/cancel', requireRole('student'), c.cancelAppointment);
module.exports = router;`,
  'routes/assistance.routes.js': `const express = require('express');
const router = express.Router();
const c = require('../controllers/assistance.controller');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);
router.post('/', requireRole('student'), c.createRequest);
router.get('/', c.getRequests);
router.patch('/:id', requireRole('admin'), c.updateRequest);
module.exports = router;`,
  'routes/admin.routes.js': `const express = require('express');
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
module.exports = router;`,
  'routes/notification.routes.js': `const express = require('express');
const router = express.Router();
const c = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.getNotifications);
router.patch('/:id/read', c.markAsRead);
module.exports = router;`,
  'seed.js': `require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Availability = require('./models/Availability');
const Appointment = require('./models/Appointment');
const AssistanceRequest = require('./models/AssistanceRequest');
const Notification = require('./models/Notification');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Availability.deleteMany({});
  await Appointment.deleteMany({});
  await AssistanceRequest.deleteMany({});
  await Notification.deleteMany({});
  
  const admin = await User.create({ name: 'Admin User', email: 'admin@campus-clinic.com', password: 'admin123', role: 'admin' });
  const doc1 = await User.create({ name: 'Dr. Sarah Johnson', email: 'doctor@campus-clinic.com', password: 'doctor123', role: 'doctor', department: 'General Medicine' });
  const doc2 = await User.create({ name: 'Dr. Rajesh Kumar', email: 'doctor2@campus-clinic.com', password: 'doctor123', role: 'doctor', department: 'Mental Health' });
  const stu = await User.create({ name: 'Sandeep Kumar', email: 'student@campus-clinic.com', password: 'student123', role: 'student', studentId: 'STU2025001' });

  for(let i=0; i<5; i++) {
    const d = new Date(); d.setDate(d.getDate()+i);
    const dateStr = d.toISOString().split('T')[0];
    const timeSlots = ['09:00','10:00','11:00','14:00','15:00','16:00'];
    await Availability.create({ doctor: doc1._id, date: dateStr, timeSlots });
    await Availability.create({ doctor: doc2._id, date: dateStr, timeSlots });
  }
  console.log('Database seeded successfully!');
  process.exit();
}
seed();`
};

for (const [file, content] of Object.entries(serverFiles)) {
  fs.writeFileSync(path.join(serverDir, file), content);
}
console.log('Server files created successfully.');
