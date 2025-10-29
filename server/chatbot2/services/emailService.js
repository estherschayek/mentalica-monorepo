const nodemailer = require("nodemailer");

/**
 * Email Service for sending feedback and notification emails
 */

// Configure email transporter
// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST || "smtp.gmail.com",
//   port: process.env.SMTP_PORT || 587,
//   secure: false,
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//   },
// });

const transporter = nodemailer.createTransport({
  host: 'smtpout.secureserver.net', // GoDaddy SMTP server
  port: 465, // or 587
  secure: true, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  logger: true,
  debug: true,
});

/**
 * Send feedback email to user after conversation ends
 * @param {Object} user - User object with email and fullName
 */
exports.sendFeedbackEmail = async (user) => {
  try {
    if (!user || !user.email) {
      throw new Error("User email is required");
    }

    const emailHTML = `
      <!DOCTYPE html>
      <html dir="rtl" lang="he">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>משוב על השיחה - Mentalica</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background-color: #4a90e2;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 5px;
          }
          .content {
            background-color: #f9f9f9;
            padding: 30px;
            margin-top: 20px;
            border-radius: 5px;
          }
          .question {
            background-color: white;
            padding: 15px;
            margin: 15px 0;
            border-radius: 5px;
            border-right: 4px solid #4a90e2;
          }
          .button {
            display: inline-block;
            padding: 10px 20px;
            margin: 5px;
            background-color: #4a90e2;
            color: white;
            text-decoration: none;
            border-radius: 5px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>תודה על השיחה ב-Mentalica</h1>
        </div>
        <div class="content">
          <p>שלום ${user.fullName || "משתמש יקר"},</p>
          <p>תודה שבחרת לשוחח איתנו היום. אנחנו מקווים שהשיחה הייתה מועילה עבורך.</p>
          
          <div class="question">
            <h3>השאלה הראשונה:</h3>
            <p><strong>האם מעוניין/ת בחיבור למטפל מקצועי לשיחות וידאו?</strong></p>
            <p>
              <a href="${process.env.APP_URL || 'https://mentalica.com'}/therapist-request?user=${user._id}&response=yes" class="button">כן, אני מעוניין/ת</a>
              <a href="${process.env.APP_URL || 'https://mentalica.com'}/therapist-request?user=${user._id}&response=no" class="button">לא, תודה</a>
            </p>
          </div>

          <div class="question">
            <h3>השאלה השנייה:</h3>
            <p><strong>האם מעוניין/ת להצטרף לקבוצת תמיכה מתאימה?</strong></p>
            <p>
              <a href="${process.env.APP_URL || 'https://mentalica.com'}/support-group?user=${user._id}&response=yes" class="button">כן, אני מעוניין/ת</a>
              <a href="${process.env.APP_URL || 'https://mentalica.com'}/support-group?user=${user._id}&response=no" class="button">לא, תודה</a>
            </p>
          </div>

          <p>זכור/י שאנחנו כאן בשבילך בכל זמן. אם תרצה/י לחזור ולשוחח איתנו, תמיד נשמח לעזור.</p>
        </div>
        <div class="footer">
          <p>Mentalica - תמיכה נפשית מותאמת אישית</p>
          <p>לשאלות או בעיות, צור קשר: <a href="mailto:support@mentalica.com">support@mentalica.com</a></p>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.SMTP_FROM || "Mentalica <noreply@mentalica.com>",
      to: user.email,
      subject: "איך הייתה השיחה שלך עם Mentalica?",
      html: emailHTML,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Feedback email sent to ${user.email}:`, info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Error sending feedback email:", error);
    throw error;
  }
};

/**
 * Send welcome email to new user
 * @param {Object} user - User object
 */
exports.sendWelcomeEmail = async (user) => {
  try {
    if (!user || !user.email) {
      throw new Error("User email is required");
    }

    const mailOptions = {
      from: process.env.SMTP_FROM || "Mentalica <noreply@mentalica.com>",
      to: user.email,
      subject: "ברוכים הבאים ל-Mentalica",
      html: `
        <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>שלום ${user.fullName || "משתמש יקר"},</h2>
          <p>ברוכים הבאים ל-Mentalica!</p>
          <p>אנחנו שמחים שהצטרפת אלינו. אנחנו כאן לספק לך תמיכה נפשית מותאמת אישית.</p>
          <p>בכל זמן שתרצה לשוחח, תמיד אפשר לחזור ולהמשיך את השיחה.</p>
          <br/>
          <p>בברכה,<br/>צוות Mentalica</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${user.email}:`, info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Error sending welcome email:", error);
    throw error;
  }
};

module.exports = exports;
