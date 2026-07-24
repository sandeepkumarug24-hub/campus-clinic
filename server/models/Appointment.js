const mongoose = require('mongoose');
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
module.exports = mongoose.model('Appointment', schema);