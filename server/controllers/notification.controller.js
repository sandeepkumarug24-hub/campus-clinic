const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const notifs = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
    res.json({ notifications: notifs, unreadCount });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    if (req.params.id === 'all') {
      await Notification.updateMany({ user: req.user._id }, { read: true });
    } else {
      await Notification.findByIdAndUpdate(req.params.id, { read: true });
    }
    res.json({ message: 'Marked read' });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};