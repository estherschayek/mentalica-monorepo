import User from '../models/userModel.js';

// בדיקה שהמשתמש מחובר ולא חסום
export const requireAuth = async (req, res, next) => {
  try {
    const currentIP = req.ip;
    const user = await User.findOne({ ip: currentIP });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'נדרש להתחבר למערכת',
        action: 'login_required'
      });
    }

    if (user.suspiciousLogin) {
      return res.status(403).json({
        success: false,
        message: 'החשבון מחייב אימות בגלל פעילות חשודה',
        action: 'verification_required',
        userId: user._id
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה באימות משתמש'
    });
  }
};