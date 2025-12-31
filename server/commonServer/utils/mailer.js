// commonServer/utils/mailer.js
require("dotenv").config();
const nodemailer = require("nodemailer");

// Get SMTP configuration from environment variables or use defaults
const SMTP_HOST = process.env.SMTP_HOST || 'smtpout.secureserver.net';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '465', 10);
const SMTP_SECURE = process.env.SMTP_SECURE === 'false' ? false : (SMTP_PORT === 465 || process.env.SMTP_SECURE === 'true');
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

// Log the configuration being used
console.log('📧 SMTP Configuration:');
console.log('   Host:', SMTP_HOST);
console.log('   Port:', SMTP_PORT);
console.log('   Secure:', SMTP_SECURE);
console.log('   User:', EMAIL_USER ? 'Set' : 'Not set');

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE, // true for port 465, false for 587
  auth: EMAIL_USER && EMAIL_PASS ? {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  } : undefined,
  logger: process.env.NODE_ENV !== 'production',
  debug: process.env.NODE_ENV !== 'production',
  // Add connection timeout and retry settings
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

// Alternative transporter configuration example:
// For Gmail SMTP- You may need to show that transporter when running locally
// when using Gmail, you might need to enable "Less secure app access" or use an App Password if 2FA is enabled
// const transporter = nodemailer.createTransport({
//   host: 'smtp.gmail.com', // <-- change based on your provider
//   port: 587, // or 587 if using TLS
//   secure: false, // true for 465, false for 587
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });
// Send an email
// בדיקת חיבור – מומלץ לפיתוח
transporter.verify((err) => {
  if (err) {
    console.error("❌ SMTP verify failed:", err.message);
  } else {
    console.log("✅ SMTP ready");
  }
});

/**
 * בניית HTML למייל
 */
function buildHtml({
  title,
  fullName,
  message1,
  message2,
  code,
  buttonText,
  buttonLink,
}) {
  return `
  <div dir="rtl" style="
    font-family: Arial, sans-serif;
    max-width: 600px;
    margin: auto;
    text-align: center;
    padding: 20px;
    border: 1px solid #ddd;
    border-radius: 8px;
  ">
    ${title ? `<h2 style="color:#333;margin-bottom:10px;">${title}</h2>` : ""}

    ${fullName ? `<p style="font-size:16px;">שלום ${fullName}</p>` : ""}

    ${message1 ? `<p style="font-size:16px;color:#555;">${message1}</p>` : ""}
    ${message2 ? `<p style="font-size:16px;color:#555;">${message2}</p>` : ""}

    ${
      code
        ? `
      <div style="
        display:inline-block;
        background:#f0f4ff;
        color:#2c3e50;
        font-size:28px;
        font-weight:bold;
        padding:12px 24px;
        border-radius:6px;
        margin:18px 0;
        letter-spacing:2px;
      ">
        ${code}
      </div>
    `
        : ""
    }

    ${
      buttonText && buttonLink
        ? `
      <div style="margin-top:16px;">
        <a href="${buttonLink}" style="
          display:inline-block;
          background:#4CAF50;
          color:#fff;
          padding:12px 24px;
          font-size:16px;
          font-weight:bold;
          border-radius:6px;
          text-decoration:none;
        ">
          ${buttonText}
        </a>
      </div>
    `
        : ""
    }

    <p style="font-size:12px;color:#999;margin-top:24px;">
      הודעה אוטומטית – אין להשיב למייל זה
    </p>
  </div>
  `;
}

/**
 * שליחת מייל כללית
 * @param {string} to
 * @param {string} subject
 * @param {object} payload - מועבר ל-buildHtml
 */
module.exports = async function sendMail(to, subject, payload = {}) {
  const html = buildHtml(payload);

  if (!EMAIL_USER || !EMAIL_PASS) {
    const error = new Error('Email credentials not configured. Set EMAIL_USER and EMAIL_PASS environment variables.');
    console.error('❌', error.message);
    throw error;
  }

  return transporter.sendMail({
    from: EMAIL_USER,
    to,
    subject,
    html,
  }).catch((error) => {
    console.error('❌ Send Error:', error.message);
    console.error('   Attempted connection to:', SMTP_HOST + ':' + SMTP_PORT);
    throw error;
  });
};
