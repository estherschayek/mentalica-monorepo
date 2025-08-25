import nodemailer from 'nodemailer';

// יצירת קוד אימות של 6 ספרות
export const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// הגדרת SMTP transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail', // או השירות שלך
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// שליחת מייל עם קוד אימות
export const sendVerificationEmail = async (email, name, code) => {
  try {
    console.log('Sending verification email to:', email);

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Mentalica - קוד אימות למכשיר חדש',
      html: `
        <div style="direction: rtl; font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
            <h2 style="color: #333; text-align: center;">🔐 קוד אימות - Mentalica</h2>
            
            <p>שלום ${name},</p>
            
            <p>זיהינו כניסה ממכשיר חדש לחשבון שלך במערכת Mentalica.</p>
            
            <div style="background-color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <p>קוד האימות שלך הוא:</p>
              <h1 style="color: #007bff; font-size: 36px; margin: 10px 0; letter-spacing: 3px;">${code}</h1>
            </div>
            
            <p><strong>הקוד תקף למשך 10 דקות בלבד.</strong></p>
            
            <p>אם לא ביצעת פעולה זו, אנא התעלם ממייל זה ופנה אלינו מיד.</p>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            
            <p style="font-size: 14px; color: #666; text-align: center;">
              Mentalica - פלטפורמה לתמיכה נפשית<br>
              מייל זה נשלח אוטומטית, אנא אל תשיב עליו
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Verification email sent successfully');

  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('שגיאה בשליחת המייל');
  }
};