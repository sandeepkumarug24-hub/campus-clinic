const AssistanceRequest = require('../models/AssistanceRequest');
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
    await sendNotification(reqst.student._id, 'Assistance Request Updated', `Status is now ${reqst.status}`, 'assistance');
    res.json(reqst);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};