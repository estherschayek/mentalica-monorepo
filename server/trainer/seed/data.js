// 📥 קובץ זה נועד להזין נתונים קבועים מראש למסד הנתונים (סוגי פעולות + סוגי מצוקה)
const mongoose = require('mongoose');
const { ActionType, DistressType } = require('../models/taskModel');

// חיבור למסד
mongoose.connect('mongodb://localhost:27017/chatflow')
  .then(async () => {
    console.log('📡 Connected to MongoDB');

    // הזנת סוגי פעולות (actionTypes)
    const actionTypes = [
      { code: 1, description: 'שאלה עם תשובות לבחירה' },
      { code: 2, description: 'שאלה עם תשובה חופשית' },
      { code: 3, description: 'הודעת טקסט של מחבר הנתב' },
      { code: 4, description: 'חיפוש GPT לפי תשובה קודמת' },
      { code: 5, description: 'העלאת תמונה' },
      { code: 6, description: 'העלאת סרטון' },
      { code: 7, description: 'העלאת קישור' },
      { code: 8, description: 'העלאת קובץ' },
      { code: 9, description: 'קישור לשיחה קיימת' },
      { code: 10, description: 'קישור לשיחה עתידית' },
      { code: 11, description: 'סיום שיחה + משוב' }
    ];

    await ActionType.deleteMany();
    await ActionType.insertMany(actionTypes);
    console.log('✅ Action types seeded');

    // הזנת סוגי מצוקה (distressTypes)
    const distressTypes = [
      { code: 1, description: 'מצוקה רגשית' },
      { code: 2, description: 'מצוקה חברתית' },
      { code: 3, description: 'מצוקה לימודית' },
      { code: 4, description: 'מצוקה התנהגותית' }
    ];

    await DistressType.deleteMany();
    await DistressType.insertMany(distressTypes);
    console.log('✅ Distress types seeded');

    mongoose.disconnect();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });
