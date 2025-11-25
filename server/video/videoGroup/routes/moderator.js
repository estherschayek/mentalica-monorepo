const express = require('express');
const router = express.Router();
const Moderator = require('../models/Moderator');

// 🔑 Fallback לפיתוח (כשאין DB)
const FALLBACK_MODERATOR = {
  username: 'admin',
  password: 'admin123'
};

router.post('/verify', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ 
        authorized: false, 
        error: 'Missing credentials' 
      });
    }

    // ניסיון 1: בדיקה ב-DB
    try {
      if (require('mongoose').connection.readyState === 1) {
        console.log('🔍 בודק ב-DB:', username);
        
        const moderator = await Moderator.findOne({ 
          username: username.toLowerCase(),
          isActive: true 
        });
        
        if (moderator) {
          const isMatch = await moderator.comparePassword(password);
          
          if (isMatch) {
            console.log('✅ מנחה אומת:', username);
            return res.json({ 
              authorized: true,
              username: moderator.username,
              fullName: moderator.fullName
            });
          } else {
            console.log('❌ סיסמא שגויה');
            return res.json({ 
              authorized: false,
              error: 'Invalid credentials' 
            });
          }
        }
        
        console.log('⚠️ מנחה לא נמצא, בודק fallback');
      }
    } catch (dbError) {
      console.log('⚠️ שגיאת DB, עובר ל-fallback');
    }

    // ניסיון 2: Fallback
    if (username.toLowerCase() === FALLBACK_MODERATOR.username && 
        password === FALLBACK_MODERATOR.password) {
      console.log('✅ נכנס דרך fallback');
      return res.json({ 
        authorized: true,
        username: FALLBACK_MODERATOR.username,
        fullName: 'Administrator'
      });
    }

    // נכשל
    console.log('❌ אימות נכשל');
    return res.json({ 
      authorized: false,
      error: 'Invalid credentials' 
    });

  } catch (error) {
    console.error('❌ Server error:', error);
    res.status(500).json({ 
      authorized: false, 
      error: 'Server error' 
    });
  }
});

module.exports = router;