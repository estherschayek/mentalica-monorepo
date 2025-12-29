// commonServer/utils/mailer.js
require("dotenv").config();
const nodemailer = require("nodemailer");

/**
 * SMTP transporter
 * עובד עם Brevo / Gmail / GoDaddy – לפי משתני סביבה
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false, // true רק אם את על 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  logger: true,
  debug: true,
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

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
};
