require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
  try {
    // יוצרים transporter עם Gmail וסיסמת האפליקציה
    let transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // בודקים חיבור
    await transporter.verify();
    console.log("✅ חיבור ל-Gmail הצליח!");

    // שליחת הודעת מבחן
    let info = await transporter.sendMail({
      from: `"Email Test" <${process.env.EMAIL_USER}>`,
      to: "intech@012.net.il", // שולח לINTECH
      subject: "בדיקת שליחת מייל מהשרת",
      text: "זוהי הודעת מבחן, אם קיבלת אותה - השרת מצליח לשלוח מיילים."
    });

    console.log("📨 מייל נשלח בהצלחה:", info.messageId);
  } catch (err) {
    console.error("❌ שגיאת שליחת מייל:", err);
  }
}

testEmail();
