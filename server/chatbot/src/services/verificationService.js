// src/services/verificationService.js - פתרון היברידי עם מצב פיתוח/פרודקשן
import nodemailer from 'nodemailer';

export const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Email credentials missing: EMAIL_USER and EMAIL_PASS are required');
  }

  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

export const sendVerificationEmail = async (email, name, code) => {
  try {
    // מצב פיתוח - הדפסה בלבד
    if (process.env.NODE_ENV === 'development' || process.env.SEND_REAL_EMAILS !== 'true') {
      console.log('📧 DEVELOPMENT MODE - Email Simulation:');
      console.log(`To: ${email}`);
      console.log(`Name: ${name}`);
      console.log(`Subject: Mentalica - קוד אימות`);
      console.log(`Code: ${code}`);
      console.log('----------------------------');
      return true;
    }

    // מצב פרודקשן - שליחה אמיתית
    console.log(`📧 PRODUCTION MODE - Sending verification email to: ${email}`);
    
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
    console.log('✅ Verification email sent successfully to:', email);
    return true;

  } catch (error) {
    console.error('❌ Error sending verification email:', error);
    
    // במצב פיתוח - ממשיך למרות השגיאה
    if (process.env.NODE_ENV === 'development' || process.env.SEND_REAL_EMAILS !== 'true') {
      console.log('🔄 Continuing in development mode despite email error');
      return true;
    }
    
    // במצב פרודקשן - כשל אמיתי
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
};

export const sendFeedbackEmail = async (email, name, chatId) => {
  try {
    // מצב פיתוח - הדפסה בלבד
    if (process.env.NODE_ENV === 'development' || process.env.SEND_REAL_EMAILS !== 'true') {
      console.log('📧 DEVELOPMENT MODE - Feedback Email Simulation:');
      console.log(`To: ${email}`);
      console.log(`Name: ${name}`);
      console.log(`Chat ID: ${chatId}`);
      console.log(`Subject: Mentalica - איך הייתה השיחה?`);
      console.log('----------------------------');
      return true;
    }

    // מצב פרודקשן - שליחה אמיתית
    console.log(`📧 PRODUCTION MODE - Sending feedback email to: ${email} (Chat ID: ${chatId})`);
    
    const transporter = createTransporter();
    
    // יצירת קישורים למשוב
    const baseUrl = process.env.FRONTEND_URL || 'https://mentalica.com';
    const feedbackUrl = `${baseUrl}/feedback/${chatId}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Mentalica - איך הייתה לך השיחה?',
      html: `
        <div style="direction: rtl; font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; line-height: 1.6;">
          <div style="background-color: #f8f9fa; padding: 30px; border-radius: 10px;">
            <h2 style="color: #2c5aa0; text-align: center; margin-bottom: 20px;">💬 תודה על השיחה - Mentalica</h2>
            
            <p style="font-size: 18px;">שלום ${name},</p>
            
            <p>איך הייתה לך השיחה שניהלת עכשיו עם Mentalica?</p>
            
            <div style="background-color: white; padding: 25px; border-radius: 8px; margin: 25px 0; border-right: 4px solid #2c5aa0;">
              <p style="margin-bottom: 15px; font-weight: bold; color: #2c5aa0;">נשמח לשמוע מאיתך:</p>
              
              <div style="margin: 20px 0;">
                <p style="font-weight: bold; margin-bottom: 10px;">האם תהיה מעוניין בחיבור למטפל מקצועי שמתאים לך לשיחות ווידאו מרחוק לתמיכה?</p>
                <div style="margin: 15px 0;">
                  <a href="${feedbackUrl}?therapist=yes" style="display: inline-block; background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-left: 10px;">כן, מעוניין 👍</a>
                  <a href="${feedbackUrl}?therapist=no" style="display: inline-block; background-color: #6c757d; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">לא תודה</a>
                </div>
              </div>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
              
              <div style="margin: 20px 0;">
                <p style="font-weight: bold; margin-bottom: 10px;">האם תהיה מעוניין להצטרף לקבוצת תמיכה מתאימה עם אנשים בעלי רקע ומצוקות דומות לשלך?</p>
                <div style="margin: 15px 0;">
                  <a href="${feedbackUrl}?support_group=yes" style="display: inline-block; background-color: #17a2b8; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-left: 10px;">כן, מעוניין 🤝</a>
                  <a href="${feedbackUrl}?support_group=no" style="display: inline-block; background-color: #6c757d; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">לא תודה</a>
                </div>
              </div>
            </div>
            
            <div style="background-color: #e8f4f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; text-align: center; font-style: italic; color: #2c5aa0;">
                "אני מקווה שהצלחתי להקל עליך היום. אתה מוזמן להמשיך ולפנות אלי בכל זמן ובכל שעה ונתמודד ביחד עם המצוקה שאתה מרגיש בימים אלה."
              </p>
            </div>
            
            <p style="font-size: 16px; color: #555;">אם תרצה לחזור ולנהל שיחה נוספת, אתה תמיד יכול לחזור לאתר שלנו.</p>
            
            <div style="text-align: center; margin: 25px 0;">
              <a href="${baseUrl}" style="display: inline-block; background-color: #2c5aa0; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-size: 16px;">חזור לאתר Mentalica</a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 25px 0;">
            
            <p style="font-size: 14px; color: #666; text-align: center;">
              Mentalica - פלטפורמה לתמיכה נפשית מקצועית<br>
              מייל זה נשלח אוטומטית, אנא אל תשיב עליו ישירות<br>
              לפניות ושאלות: <a href="mailto:support@mentalica.com" style="color: #2c5aa0;">support@mentalica.com</a>
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Feedback email sent successfully to:', email);
    return true;

  } catch (error) {
    console.error('❌ Error sending feedback email:', error);
    
    // במצב פיתוח - ממשיך למרות השגיאה  
    if (process.env.NODE_ENV === 'development' || process.env.SEND_REAL_EMAILS !== 'true') {
      console.log('🔄 Continuing in development mode despite feedback email error');
      return true;
    }
    
    // במצב פרודקשן - מייל משוב לא קריטי
    return false;
  }
};