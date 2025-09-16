import User from '../models/userModel.js';
import { generateVerificationCode, sendVerificationEmail } from '../services/verificationService.js';

// כניסה - תמיד מבקש קוד אימות
export const loginUser = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'נדרש להכניס כתובת מייל'
      });
    }

    // יוצר קוד אימות (לא שומר משתמש עדיין)
    const verificationCode = generateVerificationCode();
    
    // שליחת קוד למייל
    await sendVerificationEmail(email, 'משתמש', verificationCode);

    console.log(`Verification code sent to ${email}: ${verificationCode}`);

    res.json({
      success: true,
      message: 'נשלח קוד אימות למייל שלך. הקוד תקף למשך 10 דקות.',
      action: 'enter_verification_code',
      email: email,
      verificationCode: verificationCode, // בפיתוח בלבד - בפרודקשן להסיר
      tempData: {
        email,
        code: verificationCode,
        expiry: new Date(Date.now() + 10 * 60 * 1000)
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

// אימות קוד - בדיקה אם משתמש קיים
export const verifyCode = async (req, res) => {
  try {
    const { email, code, tempData } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'נדרש להזין את הקוד שנשלח למייל' });
    }

    // בדיקת הקוד
    if (tempData && tempData.code !== code) {
      return res.status(400).json({ success: false, message: 'קוד אימות שגוי' });
    }

    if (tempData && new Date() > new Date(tempData.expiry)) {
      return res.status(400).json({ success: false, message: 'קוד האימות פג תוקף. אנא בקש קוד חדש.' });
    }

    // עדכון המשתמש אם קיים
    let user = await User.findOne({ email });

    if (user) {
      user.isVerified = true;
      user.verificationCode = null;
      user.codeExpiry = null;
      await user.save();

      // משתמש קיים - מעבר ישיר לצ'אט
      return res.json({
        success: true,
        message: `ברוך הבא חזרה ${user.name}!`,
        action: 'start_chat',
        isExistingUser: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          gender: user.gender,
          birthYear: user.birthYear,
          preferredLanguage: user.preferredLanguage || 'hebrew'
        }
      });
    }

    // משתמש לא קיים - ישלח ליצירת פרופיל
    res.json({
      success: true,
      message: 'אימות הצליח! אנא מלא את הפרטים האישיים',
      action: 'complete_profile',
      email: email
    });

  } catch (error) {
    console.error('Code verification error:', error);
    res.status(500).json({ success: false, message: 'שגיאה באימות הקוד' });
  }
};

// השלמת פרטים - שמירה רק אם המשתמש לא קיים
// השלמת פרטים - רק למשתמשים חדשים
export const completeProfile = async (req, res) => {
  try {
    const { email, name, gender, birthYear, preferredLanguage } = req.body;
    const currentIP = req.ip;

    console.log('Completing profile for new user:', email, { name, gender, birthYear, preferredLanguage });

    if (!email || !name || !gender || !birthYear) {
      return res.status(400).json({
        success: false,
        message: 'נדרש למלא את כל השדות הנדרשים'
      });
    }

    // בדיקה נוספת שהמשתמש לא קיים (בטיחות)
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'משתמש כבר קיים במערכת'
      });
    }

    // יצירת משתמש חדש
    const newUser = await User.create({
      email,
      name,
      gender,
      birthYear: parseInt(birthYear),
      preferredLanguage: preferredLanguage || 'hebrew',
      ip: currentIP,
      isVerified: true,
      isProfileComplete: true
    });

    console.log('New user created:', newUser._id);

    res.json({
      success: true,
      message: `ברוך הבא ${name}! נרשמת בהצלחה למערכת`,
      action: 'start_chat',
      isNewUser: true,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        gender: newUser.gender,
        birthYear: newUser.birthYear,
        preferredLanguage: newUser.preferredLanguage
      }
    });

  } catch (error) {
    console.error('Complete profile error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה בשמירת הפרטים'
    });
  }
};
// שליחת קוד חדש
export const resendCode = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'נדרש כתובת מייל'
      });
    }

    const verificationCode = generateVerificationCode();
    await sendVerificationEmail(email, 'משתמש', verificationCode);

    console.log(`Resent verification code to ${email}: ${verificationCode}`);

    res.json({
      success: true,
      message: 'נשלח קוד אימות חדש למייל שלך',
      verificationCode: verificationCode, // בפיתוח בלבד
      tempData: {
        email,
        code: verificationCode,
        expiry: new Date(Date.now() + 10 * 60 * 1000)
      }
    });

  } catch (error) {
    console.error('Resend code error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה בשליחת קוד חדש'
    });
  }
};