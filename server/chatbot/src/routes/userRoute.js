import express from 'express';
import { 
  registerUser, 
  loginUser, 
  confirmDeviceChange, 
  verifyCode, 
  resendCode 
} from '../controllers/userController.js';

const router = express.Router();

// נתיבים בסיסיים
router.post('/register', registerUser);      // רישום משתמש חדש
router.post('/login', loginUser);            // כניסה למערכת

// נתיבי אבטחה
router.post('/confirm-device', confirmDeviceChange); // אישור החלפת מכשיר
router.post('/verify-code', verifyCode);             // אימות קוד
router.post('/resend-code', resendCode);             // שליחת קוד חדש

export default router;
