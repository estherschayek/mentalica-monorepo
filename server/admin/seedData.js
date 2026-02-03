// טעינת משתני סביבה מקובץ .env
require('dotenv').config();

const mongoose = require("mongoose");

// ייבוא המודלים
const Therapist = require("../commonServer/models/User");
const Organization = require("../commonServer/models/Organization");
const ActionType = require("./models/ActionType");
const Language = require("../commonServer/models/Language");
const Gender = require("./models/Gender");
const CancelReason = require("./models/CancelReason");
const OrgUser = require("./models/OrgUser");
const FixedText = require("./models/FixedText");
const Stats = require("./models/Stats");

// חיבור לבסיס הנתונים עם .env
const connectToDatabase = async () => {
  try {
    // בחירת URI לפי סביבה
    const mongoURI = process.env.NODE_ENV === 'production' 
      ? process.env.MONGODB_URI 
      : (process.env.MONGODB_LOCAL_URI || process.env.MONGODB_URI);

    if (!mongoURI) {
      throw new Error('❌ MongoDB URI is not defined in .env file');
    }

    await mongoose.connect(mongoURI);
    console.log("✅ Connected to MongoDB for seeding");
    console.log(`📊 Database: ${process.env.MONGODB_DB_NAME || 'MentalicaAdminDB'}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    
  } catch (err) {
    console.error("❌ DB Connection Error during seeding:", err);
    process.exit(1);
  }
};

// נתונים בסיסיים להוספה
const seedData = {
  // שפות בסיסיות
  languages: [
    { code: 'HE', nameHeb: 'עברית', nameEng: 'Hebrew' },
    { code: 'EN', nameHeb: 'אנגלית', nameEng: 'English' },
    { code: 'AR', nameHeb: 'ערבית', nameEng: 'Arabic' },
    { code: 'RU', nameHeb: 'רוסית', nameEng: 'Russian' },
    { code: 'FR', nameHeb: 'צרפתית', nameEng: 'French' },
    { code: 'ES', nameHeb: 'ספרדית', nameEng: 'Spanish' }
  ],

  // מגדרים בסיסיים
  genders: [
    { code: 'M', name: 'זכר' },
    { code: 'F', name: 'נקבה' },
    { code: 'O', name: 'אחר' },
    { code: 'NP', name: 'מעדיף לא לציין' }
  ],

  // סיבות ביטול שיחות
  cancelReasons: [
    { code: 'OTHER_NO_SHOW', reason: 'הצד השני לא הופיע לשיחה' },
    { code: 'USER_NOT_INTERESTED', reason: 'משתמש לא מעוניין' },
    { code: 'THERAPIST_NOT_INTERESTED', reason: 'מטפל לא מעוניין' },
    { code: 'TECHNICAL_ISSUE', reason: 'בעיה טכנית' },
    { code: 'SCHEDULING_CONFLICT', reason: 'התנגשות בלוח זמנים' },
    { code: 'PERSONAL_EMERGENCY', reason: 'חירום אישי' },
    { code: 'CONNECTIVITY_ISSUES', reason: 'בעיות חיבור' }
  ],

  // סוגי פעולות לנתב שיחות
  actionTypes: [
    { code: 'MC_Q', name: 'שאלה עם תשובות לבחירה', type: 'multipleChoice' },
    { code: 'FREE_TEXT_Q', name: 'שאלה עם תשובה בטקסט חופשי', type: 'freeText' },
    { code: 'SYS_MSG', name: 'הודעת טקסט של המערכת', type: 'systemText' },
    { code: 'AI_SEARCH', name: 'חיפוש תוכן במנוע AI', type: 'aiSearch' },
    { code: 'IMG_UPLOAD', name: 'העלאת תמונה', type: 'imageUpload' },
    { code: 'VID_UPLOAD', name: 'העלאת סרטון', type: 'videoUpload' },
    { code: 'LINK_UPLOAD', name: 'העלאת קישור', type: 'linkUpload' },
    { code: 'FILE_UPLOAD', name: 'העלאת קובץ', type: 'fileUpload' },
    { code: 'LINK_EXIST_CHAT', name: 'קישור לשיחה קיימת', type: 'linkExistingChat' },
    { code: 'LINK_FUTURE_CHAT', name: 'קישור לשיחה עתידית', type: 'linkFutureChat' },
    { code: 'END_CHAT', name: 'סיום שיחה', type: 'endChat' }
  ],

  // מטפלים דוגמה (התמחויות בסיסיות)
  therapists: [
    { code: 'PSY001', description: 'מטפל פסיכולוגי כללי', mainSpecialty: 'פסיכולוגיה', subSpecialty: 'חרדה ודכאון' },
    { code: 'PSY002', description: 'מומחה לטראומה', mainSpecialty: 'פסיכולוגיה', subSpecialty: 'פוסט טראומה' },
    { code: 'ALT001', description: 'מטפל אלטרנטיבי', mainSpecialty: 'טיפול אלטרנטיבי', subSpecialty: 'מיינדפולנס' },
    { code: 'NUT001', description: 'יועץ תזונה', mainSpecialty: 'ייעוץ תזונתי', subSpecialty: 'תורת הרמב"ם' },
    { code: 'ORG001', description: 'יועץ ארגוני', mainSpecialty: 'ייעוץ ארגוני וקהילתי', subSpecialty: 'הנחיית קבוצות' }
  ],

  // טקסטים קבועים
  fixedTexts: [
    {
      code: 'CHAT_INTRO',
      title: 'הסבר למשתמש בתחילת שיחה',
      content: `ברוכים הבאים למערכת Mentalica!

אנחנו כאן כדי לעזור לכם למצוא את הטיפול הנפשי המתאים ביותר עבורכם.

במהלך השיחה הזאת, נשאל אתכם מספר שאלות כדי להבין את הצרכים שלכם ולהתאים לכם את המטפל המתאים ביותר.

השיחה היא חסויה ובטוחה. תוכלו לצאת בכל שלב אם תרגישו צורך.

האם אתם מוכנים להתחיל?`
    },
    {
      code: 'ROUTING_EXPLANATION',
      title: 'הצגת הסבר לניהול נתבי שיחות',
      content: `מערכת ניהול נתבי השיחות:

1. כל שיחה עוברת דרך מסלול מותאם אישית
2. המערכת שואלת שאלות ממוקדות להבנת הצרכים
3. בסוף התהליך, המשתמש מקבל התאמה למטפל מתאים
4. ניתן לקבוע שיחת וידאו עם המטפל שנבחר
5. כל השלבים נשמרים לצורך מעקב ושיפור השירות

מערכת הניתוב מאפשרת גמישות מלאה בהתאמת התהליך לכל משתמש.`
    },
    {
      code: 'FIRST_TIME_DECLARATION',
      title: 'למשתמש לפני תחילת שיחה בפעם הראשונה (הצהרה)',
      content: `הצהרת פרטיות והסכמה לטיפול:

• המידע שתשתפו איתנו יישמר באופן חסוי ומוגן
• השירות אינו מחליף טיפול רפואי מקצועי במקרים חריגים
• תוכלו להפסיק את השיחה בכל עת
• נתוני השיחה ישמשו לשיפור השירות (באופן אנונימי)
• במקרה של סכנה מיידית, אנא פנו לשירותי חירום

באמצעות המשך השיחה, אתם מסכימים לתנאים אלה.

האם אתם מסכימים להמשיך?`
    }
  ],

  // סטטיסטיקות התחלתיות (אפסים - יתעדכן אוטומטית)
  stats: {
    therapistsRegistered: 0,
    therapistsApproved: 0,
    therapistsAllowedToRoute: 0,
    therapistsPendingApproval: 0,
    usersWithChat: 0,
    usersWithoutChat: 0,
    avgWordsBeforeExit: 0,
    videoCalls: {
      scheduled: 0,
      completed: 0,
      missed: 0,
      future: 0
    }
  }
};

// פונקציה לניקוי הנתונים הקיימים (אופציונלי)
const clearExistingData = async () => {
  console.log("🧹 מנקה נתונים קיימים...");
  
  try {
    await Language.deleteMany({});
    await Gender.deleteMany({});
    await CancelReason.deleteMany({});
    await ActionType.deleteMany({});
    await Therapist.deleteMany({});
    await FixedText.deleteMany({});
    await Stats.deleteMany({});
    console.log("✅ ניקוי הושלם");
  } catch (error) {
    console.error("❌ שגיאה בניקוי נתונים:", error);
    throw error;
  }
};

// פונקציה להוספת הנתונים
const seedDatabase = async () => {
  try {
    console.log("🌱 מתחיל להוסיף נתונים בסיסיים...");

    // שפות
    console.log("📚 מוסיף שפות...");
    await Language.insertMany(seedData.languages);
    console.log(`✅ ${seedData.languages.length} שפות נוספו`);

    // מגדרים
    console.log("👥 מוסיף מגדרים...");
    await Gender.insertMany(seedData.genders);
    console.log(`✅ ${seedData.genders.length} מגדרים נוספו`);

    // סיבות ביטול
    console.log("❌ מוסיף סיבות ביטול...");
    await CancelReason.insertMany(seedData.cancelReasons);
    console.log(`✅ ${seedData.cancelReasons.length} סיבות ביטול נוספו`);

    // סוגי פעולות
    console.log("⚙️ מוסיף סוגי פעולות...");
    await ActionType.insertMany(seedData.actionTypes);
    console.log(`✅ ${seedData.actionTypes.length} סוגי פעולות נוספו`);

    // מטפלים
    console.log("👨‍⚕️ מוסיף מטפלים...");
    await Therapist.insertMany(seedData.therapists);
    console.log(`✅ ${seedData.therapists.length} מטפלים נוספו`);

    // טקסטים קבועים
    console.log("📝 מוסיף טקסטים קבועים...");
    await FixedText.insertMany(seedData.fixedTexts);
    console.log(`✅ ${seedData.fixedTexts.length} טקסטים קבועים נוספו`);

    // סטטיסטיקות התחלתיות
    console.log("📊 מוסיף סטטיסטיקות התחלתיות...");
    await Stats.create(seedData.stats);
    console.log("✅ סטטיסטיקות התחלתיות נוספו");

    console.log("🎉 כל הנתונים הבסיסיים נוספו בהצלחה!");
    
  } catch (error) {
    console.error("❌ שגיאה בהוספת נתונים:", error);
    throw error;
  }
};

// הפעלת הסקריפט
const runSeed = async () => {
  console.log("🚀 מתחיל תהליך הוספת נתונים בסיסיים ל-Mentalica Admin");
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  try {
    // התחברות לבסיס הנתונים
    await connectToDatabase();
    
    // שאלה האם לנקות נתונים קיימים
    const args = process.argv.slice(2);
    if (args.includes('--clear')) {
      console.log("🧹 נבחרה אופציית ניקוי נתונים קיימים");
      await clearExistingData();
    }

    // בדיקה אם כבר יש נתונים
    const existingLanguages = await Language.countDocuments();
    if (existingLanguages > 0 && !args.includes('--force')) {
      console.log("📊 נמצאו נתונים קיימים בבסיס הנתונים");
      console.log("💡 השתמש ב --clear כדי לנקות נתונים קיימים או --force כדי להוסיף בכל מקרה");
      process.exit(0);
    }

    await seedDatabase();
    
    console.log("✨ תהליך הושלם! המערכת מוכנה לשימוש.");
    
  } catch (error) {
    console.error("💥 שגיאה חמורה:", error);
    process.exit(1);
  } finally {
    // סגירת החיבור לבסיס הנתונים
    await mongoose.connection.close();
    console.log("🔌 חיבור לבסיס הנתונים נסגר");
    process.exit(0);
  }
};

// הפעלה
runSeed();