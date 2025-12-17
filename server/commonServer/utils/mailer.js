// Utility for sending emails using nodemailer
const nodemailer = require('nodemailer');
require('dotenv').config();

// Configure email transporter for GoDaddy SMTP
// You may need to hide this transporter when running locally
// const transporter = nodemailer.createTransport({
//   host: 'smtpout.secureserver.net', // GoDaddy SMTP server
//   port: 465, // or 587
//   secure: true, // true for port 465, false for 587
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
//   logger: true,
//   debug: true,
// });

// Alternative transporter configuration example:
// For Gmail SMTP- You may need to show that transporter when running locally
// when using Gmail, you might need to enable "Less secure app access" or use an App Password if 2FA is enabled
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com', // <-- change based on your provider
  port: 587, // or 587 if using TLS
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
// Send an email

const sendMail=(to, subject, { title, fullName, message1,message2, code, buttonText, buttonLink })=> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; text-align: center; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h1 style="color: #333; margin-bottom: 20px;">${title}</h1>
      <h2>Hello,${fullName}</h2>
      <p style="font-size: 16px; color: #555;">${message1}</p>
      <p style="font-size: 16px; color: #555;">${message2}</p>
      ${
        code
          ? `<div style="display: inline-block; background-color: #f0f4ff; color: #2c3e50; font-size: 28px; font-weight: bold; padding: 12px 24px; border-radius: 6px; margin: 20px 0;">
               ${code}
             </div>`
          : ''
      }
      ${
        buttonText && buttonLink
          ? `<a href="${buttonLink}" 
               style="display: inline-block; background-color: #4CAF50; color: white; padding: 12px 24px; font-size: 16px; font-weight: bold; border-radius: 6px; text-decoration: none; margin-top: 20px;">
               ${buttonText}
             </a>`
          : ''
      }
      <p style="font-size: 14px; color: #888; margin-top: 20px;">
        This is an automated message. Please do not reply.
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    html,
  });
}

module.exports = sendMail;