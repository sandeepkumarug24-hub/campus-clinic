const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['waiting', 'accepted', 'completed'], default: 'waiting' }
}, { timestamps: true });

module.exports = mongoose.model('QueueRequest', schema);
