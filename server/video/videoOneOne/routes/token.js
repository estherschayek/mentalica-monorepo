const express = require('express');
const router = express.Router();
const { generateToken, validateRequest } = require('../utils/twilioUtils');

// נתב ליצירת טוקן גישה ל-Twilio Video
router.get('/', async (req, res) => {
  try {
    // וולידציה של הבקשה
    const validation = validateRequest(req.query);
    if (!validation.isValid) {
      return res.status(400).json({ 
        error: 'Invalid request', 
        details: validation.errors 
      });
    }

   const identity = (req.query.identity || '').trim();
const room = (req.query.room || '').trim();
    
    // יצירת טוקן
    const tokenData = generateToken(identity, room);
    
    res.json({
      success: true,
      identity,
      token: tokenData.token,
      expires: tokenData.expires
    });
    
  } catch (error) {
    console.error('Error in token route:', error);
    res.status(500).json({ 
      error: 'Failed to generate token',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

//  ותקינותו נתב לבדיקת סטטוס השרת
router.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});


module.exports = router;