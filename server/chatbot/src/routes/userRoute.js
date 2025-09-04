import express from 'express';
import { 
  loginUser,
  verifyCode,
  completeProfile,
  resendCode 
} from '../controllers/userController.js';

const router = express.Router();

router.post('/login', loginUser);            // כניסה עם מייל
router.post('/verify-code', verifyCode);     // אימות קוד
router.post('/complete-profile', completeProfile); // השלמת פרטים
router.post('/resend-code', resendCode);     // שליחת קוד חדש

export default router;