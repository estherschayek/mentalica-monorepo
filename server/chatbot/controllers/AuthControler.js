const User = require('../../commonServer/models/User');
const sendMail = require('../../commonServer/utils/mailer');
class AuthController {
  // יצירת קוד אקראי
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // שליחת קוד ללקוח
  async sendLogin(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'אנא הזן כתובת מייל'
        });
      }

      // בדוק אם המשתמש קיים
      let user = await User.findOne({ email });
      const otp = this.generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // תוקף 10 דקות

      if (user) {
        // משתמש קיים - שלח קוד אימות
        user.otp = { code: otp, expiresAt };
        await user.save();

        await sendMail(email, 'קוד אימות כניסה', {
          title: 'כניסה לאפליקציה',
          fullName: user.fullName || 'משתמש',
          message1: 'קוד האימות שלך:',
          message2: 'הקוד תוקף ל-10 דקות בלבד',
          code: otp
        });

        return res.status(200).json({
          success: true,
          message: 'קוד אימות נשלח לאימייל שלך',
          isNewUser: false
        });
      }else{
        res.status(404).json({
          success: false,
          message: 'משתמש לא נמצא. אנא הירשם תחילה'
        });
      }
    } catch (error) {
      console.error('Error in sendLogin:', error);
      res.status(500).json({
        success: false,
        message: 'שגיאה בשליחת הקוד. אנא נסה שוב'
      });
    }
  }

  // אימות קוד
  async verifyCode(req, res) {
    try {
      const { email, code, fullName } = req.body;

      if (!email || !code) {
        return res.status(400).json({
          success: false,
          message: 'אנא הזן אימייל וקוד אימות'
        });
      }

      const user = await User.findOne({ email });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'משתמש לא נמצא'
        });
      }

      // בדוק אם הקוד תוקף
      if (!user.otp || !user.otp.code) {
        return res.status(400).json({
          success: false,
          message: 'לא היה קוד אימות. בקש קוד חדש'
        });
      }

      // בדוק אם הקוד עדיין בתוקף
      if (new Date() > user.otp.expiresAt) {
        return res.status(400).json({
          success: false,
          message: 'הקוד פג תוקף. בקש קוד חדש'
        });
      }

      // בדוק אם הקוד נכון
      if (user.otp.code !== code) {
        return res.status(400).json({
          success: false,
          message: 'קוד אימות שגוי'
        });
      }

      // קוד נכון - אמת משתמש
      user.isVerified = true;
      
      // אם משתמש חדש, עדכן את השם
      if (fullName) {
        user.fullName = fullName;
      }

      user.otp = null; // מחק את הקוד
      await user.save();

      res.status(200).json({
        success: true,
        message: 'כניסה בהצלחה',
        data: {
          userId: user._id,
          email: user.email,
          fullName: user.fullName,
          isNewUser: !user.fullName // אם אין שם, זה משתמש חדש
        }
      });
    } catch (error) {
      console.error('Error in verifyCode:', error);
      res.status(500).json({
        success: false,
        message: 'שגיאה באימות הקוד'
      });
    }
  }
}

module.exports = new AuthController();