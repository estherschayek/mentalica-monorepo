import User from '../models/userModel.js';
import { generateVerificationCode, sendVerificationEmail } from '../services/verificationService.js';

// רישום משתמש חדש
export const registerUser = async (req, res) => {
  try {
    const { name, email, gender, birthYear } = req.body;
    const ip = req.ip;

    console.log('Attempting to register user:', { name, email, gender, birthYear, ip });

    // בדיקה שהמייל לא קיים
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'כתובת המייל כבר רשומה במערכת' 
      });
    }

    // יצירת משתמש חדש
    const user = await User.create({
      name,
      email,
      gender,
      birthYear,
      ip
    });

    console.log('User registered successfully:', user._id);

    res.status(201).json({
      success: true,
      message: 'נרשמת בהצלחה למערכת!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      message: 'שגיאה ברישום, אנא נסה שוב' 
    });
  }
};

// כניסה למערכת
export const loginUser = async (req, res) => {
  try {
    const { email } = req.body;
    const currentIP = req.ip;

    console.log('Login attempt:', { email, currentIP });

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'נדרש להכניס כתובת מייל'
      });
    }

    // חיפוש המשתמש לפי מייל
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'המשתמש לא קיים במערכת',
        action: 'register'
      });
    }

    // בדיקה אם ה-IP השתנה
    if (user.ip !== currentIP) {
      console.log('Suspicious login detected:', { oldIP: user.ip, newIP: currentIP });
      
      // מעדכן שיש כניסה חשודה
      user.suspiciousLogin = true;
      await user.save();

      return res.status(403).json({
        success: false,
        message: 'זיהינו כניסה חשודה למערכת עם כתובת המייל שלך. אנחנו חייבים לקבל את אישורך שהחלפת מכשיר.',
        action: 'confirm_device_change',
        userId: user._id
      });
    }

    // כניסה רגילה
    console.log('Normal login successful for user:', user._id);
    
    res.json({
      success: true,
      message: 'התחברת בהצלחה למערכת',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה בכניסה למערכת'
    });
  }
};

// אישור החלפת מכשיר
export const confirmDeviceChange = async (req, res) => {
  try {
    const { userId, confirmed } = req.body;

    console.log('Device change confirmation:', { userId, confirmed });

    if (!userId || confirmed === undefined) {
      return res.status(400).json({
        success: false,
        message: 'נתונים חסרים'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'משתמש לא נמצא'
      });
    }

    if (!confirmed) {
      return res.status(403).json({
        success: false,
        message: 'הגישה נדחתה. אם זה לא היית אתה, צור קשר עם התמיכה.'
      });
    }

    // יצירת קוד אימות
    const verificationCode = generateVerificationCode();
    const codeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 דקות

    user.verificationCode = verificationCode;
    user.codeExpiry = codeExpiry;
    await user.save();

    console.log('Verification code generated:', verificationCode);

    // שליחת המייל
    await sendVerificationEmail(user.email, user.name, verificationCode);

    res.json({
      success: true,
      message: 'נשלח קוד אימות למייל שלך. הקוד תקף למשך 10 דקות.',
      action: 'enter_verification_code',
      userId: user._id
    });

  } catch (error) {
    console.error('Device change confirmation error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה באישור החלפת מכשיר'
    });
  }
};

// אימות הקוד והעדכון של IP
export const verifyCode = async (req, res) => {
  try {
    const { userId, code } = req.body;
    const currentIP = req.ip;

    console.log('Code verification attempt:', { userId, code: code ? 'provided' : 'missing', currentIP });

    if (!userId || !code) {
      return res.status(400).json({
        success: false,
        message: 'נדרש להזין את הקוד שנשלח למייל'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'משתמש לא נמצא'
      });
    }

    // בדיקת הקוד
    if (!user.verificationCode || user.verificationCode !== code) {
      return res.status(400).json({
        success: false,
        message: 'קוד אימות שגוי'
      });
    }

    // בדיקת תוקף הקוד
    if (!user.codeExpiry || new Date() > user.codeExpiry) {
      return res.status(400).json({
        success: false,
        message: 'קוד האימות פג תוקף. אנא בקש קוד חדש.'
      });
    }

    // הכל תקין - עדכון ה-IP וניקוי הדגלים
    user.ip = currentIP;
    user.suspiciousLogin = false;
    user.verificationCode = null;
    user.codeExpiry = null;
    await user.save();

    console.log('Code verified successfully, IP updated for user:', user._id);

    res.json({
      success: true,
      message: 'המכשיר אומת בהצלחה! כעת תוכל להמשיך להשתמש במערכת.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Code verification error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה באימות הקוד'
    });
  }
};

// שליחת קוד חדש (במקרה שפג תוקף)
export const resendCode = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'משתמש לא נמצא'
      });
    }

    if (!user.suspiciousLogin) {
      return res.status(400).json({
        success: false,
        message: 'אין צורך בקוד אימות'
      });
    }

    // יצירת קוד חדש
    const verificationCode = generateVerificationCode();
    const codeExpiry = new Date(Date.now() + 10 * 60 * 1000);

    user.verificationCode = verificationCode;
    user.codeExpiry = codeExpiry;
    await user.save();

    await sendVerificationEmail(user.email, user.name, verificationCode);

    res.json({
      success: true,
      message: 'נשלח קוד אימות חדש למייל שלך'
    });

  } catch (error) {
    console.error('Resend code error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה בשליחת קוד חדש'
    });
  }
};
