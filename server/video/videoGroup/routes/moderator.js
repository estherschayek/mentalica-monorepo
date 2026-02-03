const express = require('express');
const router = express.Router();
const Moderator = require('../models/Moderator');
const {connectDB} = require('../config/database');
require('dotenv').config();

// אימות מנחה
router.post('/verify', async (req, res) => {
  try {
    const { username, password, roomName } = req.body;

    console.log('🔐 ניסיון אימות מנחה:', { username, roomName });

    // אם אין username או password
    if (!username || !password) {
      console.log('❌ חסרים פרטים');
      return res.json({ authorized: false, message: 'חסרים פרטים' });
    }

    // ניסיון 1: בדיקה מול DB (אם מחובר)
    try {
      await connectDB();
      
      const moderator = await Moderator.findOne({ username });
      
      if (moderator) {
        const isValid = await moderator.comparePassword(password);
        
        if (isValid) {
          console.log('✅ אימות הצליח דרך DB:', username);
          return res.json({ 
            authorized: true, 
            moderatorId: moderator._id,
            source: 'database'
          });
        } else {
          console.log('❌ סיסמא שגויה ב-DB');
        }
      } else {
        console.log('⚠️ מנחה לא נמצא ב-DB, מנסה fallback');
      }
    } catch (dbError) {
      console.log('⚠️ שגיאת DB, עובר ל-fallback:', dbError.message);
    }

    // ניסיון 2: Fallback למשתמש ברירת מחדל
    const DEFAULT_USERNAME = process.env.DEFAULT_USERNAME;
    const DEFAULT_PASSWORD = process.env.DEFAULT_PASSWORD;

    if (username === DEFAULT_USERNAME && password === DEFAULT_PASSWORD) {
      console.log('✅ אימות הצליח דרך fallback:', username);
      return res.json({ 
        authorized: true,
        moderatorId: 'default-admin',
        source: 'fallback'
      });
    }

    // אם הגענו לכאן - האימות נכשל
    console.log('❌ אימות נכשל עבור:', username);
    return res.json({ 
      authorized: false, 
      message: 'שם משתמש או סיסמא שגויים' 
    });

  } catch (error) {
    console.error('❌ שגיאה באימות מנחה:', error);
    
    // גם במקרה של שגיאה, ננסה את ה-fallback
    const DEFAULT_USERNAME = process.env.DEFAULT_USERNAME;
    const DEFAULT_PASSWORD = process.env.DEFAULT_PASSWORD;
    
    const { username, password } = req.body;
    
    if (username === DEFAULT_USERNAME && password === DEFAULT_PASSWORD) {
      console.log('✅ אימות הצליח דרך fallback (אחרי שגיאה)');
      return res.json({ 
        authorized: true,
        moderatorId: 'default-admin',
        source: 'fallback-after-error'
      });
    }
    
    return res.json({ 
      authorized: false, 
      message: 'שגיאת שרת' 
    });
  }
});

module.exports = router;