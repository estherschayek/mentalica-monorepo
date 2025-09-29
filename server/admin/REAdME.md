# 📦 Mentalica Admin API

## 🧠 תיאור הרכיב
מערכת ניהול אדמין למערכת Mentalica - פלטפורמה לחיבור בין מטפלים ומשתמשים בתחום הבריאות הנפשית. המערכת מספקת API מלא לניהול מטפלים, ארגונים, נתבי שיחות, וסטטיסטיקות המערכת.

## 👤 בעל/ת אחריות
חדוי

## 📌 תחומי אחריות
- ניהול מטפלים ואישור הרשמותיהם למערכת
- ניהול ארגונים ומשתמשי ארגון
- ניהול סוגי פעולות ונתבי שיחות
- מעקב אחר סטטיסטיקות המערכת
- ניהול טקסטים קבועים ותצורת המערכת
- ניהול שפות, מגדרים וסיבות ביטול שיחות

## 🗂 תלות בתיקיות אחרות
- `./models/` – מודלים של בסיס הנתונים (Therapist, Organization, ActionType, וכו')
- `./routes/` – נתיבי API לכל אחד מהמודלים
- `./services/` – שכבת הלוגיקה העסקית
- `./repositories/` – שכבת הגישה לבסיס הנתונים

## 🛠 טכנולוגיות/כלים
- **Node.js** - סביבת הרצה
- **Express.js** - פריימוורק לשרת API
- **MongoDB** - בסיס נתונים NoSQL
- **Mongoose** - ODM למונגו
- **CORS** - תמיכה בבקשות cross-origin

## 🚀 הפעלה מקומית
```bash
# התקנת dependencies
npm install

# הפעלת השרת
node index.js

# הפעלת נתונים בסיסיים (seed)
node seed.js

# הפעלת נתונים בסיסיים עם ניקוי קיים
node seed.js --clear
```

## 📊 נתיבי API עיקריים
- **GET/POST/PUT/DELETE** `/api/therapists` - ניהול מטפלים
- **GET/POST/PUT/DELETE** `/api/organizations` - ניהול ארגונים
- **GET/POST/PUT/DELETE** `/api/action-types` - ניהול סוגי פעולות
- **GET/POST/PUT/DELETE** `/api/languages` - ניהול שפות
- **GET/POST/PUT/DELETE** `/api/genders` - ניהול מגדרים
- **GET/POST/PUT/DELETE** `/api/cancel-reasons` - ניהול סיבות ביטול
- **GET/POST/PUT/DELETE** `/api/org-users` - ניהול משתמשי ארגון
- **GET/POST/PUT/DELETE** `/api/fixed-texts` - ניהול טקסטים קבועים
- **GET** `/api/stats` - סטטיסטיקות המערכת

## 🗄️ מבנה בסיס הנתונים
המערכת כוללת מודלים עבור:
- **Therapist** - מטפלים (קוד, תיאור, התמחויות)
- **Organization** - ארגונים
- **ActionType** - סוגי פעולות לנתב שיחות
- **Language** - שפות מערכת
- **Gender** - מגדרים
- **CancelReason** - סיבות ביטול שיחות
- **OrgUser** - משתמשי ארגון
- **FixedText** - טקסטים קבועים
- **Stats** - סטטיסטיקות מערכת

## 🚧 הערות פיתוח
- השרת רץ כברירת מחדל על פורט 8000
- בסיס הנתונים: `mongodb://127.0.0.1:27017/MentalicaAdminDB`
- המערכת כוללת middleware גלובלי לטיפול בשגיאות
- קובץ ה-seed מכיל נתונים בסיסיים הכרחיים להפעלת המערכת
- כל הודעות השגיאה והממשק בעברית
- המערכת תומכת בסגירה graceful עם SIGINT