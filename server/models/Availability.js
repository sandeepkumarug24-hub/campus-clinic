const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  timeSlots: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
schema.index({ doctor: 1, date: 1 }, { unique: true });
module.exports = mongoose.model('Availability', schema);