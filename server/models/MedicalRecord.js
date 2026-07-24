const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  diagnosis: { type: String, required: true },
  prescriptions: [{ medicine: String, dosage: String, instructions: String }],
  notes: String
}, { timestamps: true });
module.exports = mongoose.model('MedicalRecord', schema);