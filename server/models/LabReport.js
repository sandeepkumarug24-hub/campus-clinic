const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testName: { type: String, required: true },
  status: { type: String, enum: ['requested', 'processing', 'completed'], default: 'requested' },
  scheduledDate: { type: Date, required: true },
  address: { type: String, required: true },
  paymentAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  assignedWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  results: String,
  reportFileUrl: String
}, { timestamps: true });
module.exports = mongoose.model('LabReport', schema);