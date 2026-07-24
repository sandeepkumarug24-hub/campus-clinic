const User = require('../models/User');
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
};