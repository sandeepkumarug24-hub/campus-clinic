const LabReport = require('../models/LabReport');
exports.getReports = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.student = req.user._id;
    // lab_worker sees all, admin sees all
    const reports = await LabReport.find(query)
      .populate('student', 'name')
      .populate('assignedWorker', 'name')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch(err) { res.status(500).json({message: err.message}); }
};

exports.requestTest = async (req, res) => {
  try {
    const { testName, scheduledDate, address, paymentAmount } = req.body;
    const report = await LabReport.create({ 
      student: req.user._id,
      testName,
      scheduledDate,
      address,
      paymentAmount
    });
    res.status(201).json(report);
  } catch(err) { res.status(500).json({message: err.message}); }
};
exports.updateReport = async (req, res) => {
  try {
    const update = { ...req.body };
    // Stamp the worker who is processing it
    if (req.user.role === 'lab_worker') {
      update.assignedWorker = req.user._id;
    }
    const report = await LabReport.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('student', 'name')
      .populate('assignedWorker', 'name');
    res.json(report);
  } catch(err) { res.status(500).json({message: err.message}); }
};