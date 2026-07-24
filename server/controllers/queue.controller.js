const QueueRequest = require('../models/QueueRequest');

exports.joinQueue = async (req, res) => {
  try {
    const { requestedDoctor } = req.body;
    
    // Check if already in queue
    const existing = await QueueRequest.findOne({ student: req.user.id, status: 'waiting' });
    if (existing) {
      return res.status(400).json({ message: 'You are already in the queue' });
    }

    const request = await QueueRequest.create({
      student: req.user.id,
      requestedDoctor: requestedDoctor || null,
      status: 'waiting'
    });
    
    await request.populate('student', 'name email');
    if (request.requestedDoctor) await request.populate('requestedDoctor', 'name');

    req.io.emit('queue_updated', request);
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Error joining queue' });
  }
};

exports.getQueue = async (req, res) => {
  try {
    if (req.user.role === 'student') {
      const myRequest = await QueueRequest.findOne({ student: req.user.id, status: { $in: ['waiting', 'accepted'] } })
        .populate('assignedDoctor', 'name');
      return res.json(myRequest ? [myRequest] : []);
    }
    
    // Doctor sees waiting requests (either general or assigned to them specifically)
    const requests = await QueueRequest.find({
      status: 'waiting',
      $or: [ { requestedDoctor: null }, { requestedDoctor: req.user.id } ]
    }).populate('student', 'name email').sort('-createdAt');
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching queue' });
  }
};

exports.acceptRequest = async (req, res) => {
  try {
    const request = await QueueRequest.findOneAndUpdate(
      { _id: req.params.id, status: 'waiting' },
      { status: 'accepted', assignedDoctor: req.user.id },
      { new: true }
    ).populate('student', 'name email').populate('assignedDoctor', 'name');

    if (!request) return res.status(404).json({ message: 'Request not found or already accepted' });

    req.io.emit('queue_updated', request);
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: 'Error accepting request' });
  }
};
