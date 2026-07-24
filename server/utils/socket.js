const Notification = require('../models/Notification');
const Message = require('../models/Message');
let ioInstance;

exports.initSocket = (io) => {
  ioInstance = io;
  io.on('connection', socket => {
    socket.on('join', userId => { socket.join(userId); });
    
    // Chat Message
    socket.on('send_message', async (data) => {
      try {
        const msg = await Message.create({ sender: data.sender, receiver: data.receiver, text: data.text });
        io.to(data.receiver).emit('receive_message', msg);
      } catch (err) {
        console.error('Socket message error:', err.message);
      }
    });


  });
};

exports.sendNotification = async (userId, title, message, type, link) => {
  const notif = await Notification.create({ user: userId, title, message, type, link });
  if (ioInstance) ioInstance.to(userId.toString()).emit('notification', notif);
};