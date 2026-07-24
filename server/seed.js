require('dotenv').config();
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
seed();