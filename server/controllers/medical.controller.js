const MedicalRecord = require('../models/MedicalRecord');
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
};