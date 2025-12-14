require('dotenv').config();
const mongoose = require('mongoose');
const Moderator = require('../models/Moderator');

async function addModerator(username, password, fullName) {
  try {
    if (!process.env.MONGO_URI) {
      console.log('❌ אין MONGO_URI ב-.env');
      console.log('הוסף את הכתובת של MongoDB ל-.env');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ מחובר ל-MongoDB');

    // בדוק אם כבר קיים
    const existing = await Moderator.findOne({ username });
    if (existing) {
      console.log(`⚠️ המנחה "${username}" כבר קיים`);
      process.exit(0);
    }

    // צור מנחה חדש
    const moderator = new Moderator({
      username,
      password,
      fullName
    });

    await moderator.save();
    
    console.log('✅ מנחה נוצר בהצלחה!');
    console.log(`   שם משתמש: ${username}`);
    console.log(`   סיסמא: ${password}`);
    console.log(`   שם מלא: ${fullName}`);
    
    process.exit(0);

  } catch (error) {
    console.error('❌ שגיאה:', error.message);
    process.exit(1);
  }
}

// קריאה לפונקציה
const username = process.argv[2];
const password = process.argv[3];
const fullName = process.argv[4];

if (!username || !password || !fullName) {
  console.log('❌ חסרים פרמטרים');
  console.log('שימוש:');
  console.log('node scripts/addModerator.js <username> <password> <fullName>');
  console.log('דוגמה:');
  console.log('node scripts/addModerator.js tamar tamar123 "תמר כהן"');
  process.exit(1);
}

addModerator(username, password, fullName);