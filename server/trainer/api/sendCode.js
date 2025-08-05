// API endpoint to send OTP code to user's email
const express = require('express');
const router = express.Router();
const OtpCode = require('../../commonServer/models/OtpCode');
const User = require('../../commonServer/models/User');
const sendMail = require('../../commonServer/utils/mailer');

router.post('/send', async (req, res) => {
  try {
    const { email } = req.body;
    
    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiry
    await OtpCode.deleteMany({ email }); // Remove previous codes for this email
    await OtpCode.create({ email, code, expiresAt });
    
    try {
      await sendMail(email, 'Verification Code', `Your verification code is: ${code}`);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  } catch (error) {
    console.error('Error in sendCode:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
