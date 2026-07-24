const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

exports.sendMail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
    console.log('Email sent:', info.messageId);
  } catch (err) {
    console.error('Email error:', err);
  }
};

exports.appointmentStatusEmail = (studentName, doctorName, status, date, timeSlot) => {
  let color = status === 'approved' ? 'green' : status === 'rejected' ? 'red' : 'orange';
  return {
    subject: `Appointment ${status.toUpperCase()} - Campus Clinic`,
    html: `<h2 style="color:${color}">Your appointment was ${status}</h2>
    <p>Hi ${studentName},</p>
    <p>Your appointment with ${doctorName} on ${new Date(date).toLocaleDateString()} at ${timeSlot} has been <strong>${status}</strong>.</p>
    <p>Log in to your dashboard to view details.</p>`
  };
};