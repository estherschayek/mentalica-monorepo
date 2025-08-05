// API endpoint to verify OTP code
const express = require('express');
const router = express.Router();
const OtpCode = require('../../commonServer/models/OtpCode');
const User = require('../../commonServer/models/User');
const jwt = require('jsonwebtoken');

router.post('/verify', async (req, res) => {
  try {
    const { email, code } = req.body;
    const record = await OtpCode.findOne({ email, code });
    if (!record) return res.status(400).json({ success: false, message: 'Invalid code' });
    if (record.expiresAt < new Date()) return res.status(400).json({ success: false, message: 'Code expired' });
    
    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );
    
    // Remove code after use
    await OtpCode.deleteOne({ _id: record._id });
    
    // Set JWT in httpOnly cookie
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });
    
    res.json({ 
      success: true, 
      message: 'Code verified successfully',
      user: {
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        specialization: user.specialization,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    console.error('Error in OTP verification:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
