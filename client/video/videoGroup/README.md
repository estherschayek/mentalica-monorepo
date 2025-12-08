# 📦 videoGroup

## 🧠 תיאור הרכיב
מערכת שיחות וידאו קבוצתיות (עד 12 משתתפים) עם ניהול זמן מתקדם, בקרת מנחה, והתראות חזותיות.

## 👤 בעל/ת אחריות
תמר

## 📌 תחומי אחריות
- ניהול חדר וידאו קבוצתי עם Twilio Video
- מערכת ניהול זמן: מנחה 10%, משתתפים 90%
- בקרת מנחה: התחלה/עצירת דיבור, העברת זמן
- התראות חזותיות: הבהוב 30 שניות אחרונות
- השתקה אוטומטית ב--0:30
- צ'אט, אימוג'י, הרמת יד
- שיתוף מסך והקלטה

## 🗂 תלות בתיקיות אחרות
- `../commonVideo/` – רכיבים משותפים (Controls, Chat, Emoji)
- `../../server/` – API לטוקנים ואימות מנחה

## 🛠 טכנולוגיות/כלים
- **Frontend**: React, Twilio Video SDK
- **Backend**: Node.js, Express
- **Database**: MongoDB (לאימות מנחה)
- **Styling**: CSS Modules

## 🚀 הוראות הפעלה

### Server:
```bash
cd server/video/videoGroup
npm install
node index.js
```

### Client:
```bash
cd client/video/videoGroup
npm install
npm run dev 
```

### כניסה כמנחה (ללא DB):
- שם משתמש: `admin`
- סיסמה: `admin123`

## 🚧 הערות פיתוח

### חשוב לדעת:
- **ללא חיבור ל-DB**: אפשר להיכנס כמנחה עם `admin / admin123`
- **Twilio Credentials**: צריך `TWILIO_ACCOUNT_SID` ו-`TWILIO_AUTH_TOKEN` ב-`.env`
- **NetFree**: אם יש חסימה, להוסיף `video.twilio.com` ו-`global.turn.twilio.com` להיתרים

### מבנה זמנים:
- 0:30 → הבהוב מתחיל (אדום↔צהוב)
- 0:00 → טקסט אדום מהבהב
- -0:30 → השתקה אוטומטית + עצירת הבהוב

### Refs חשובים:
- `userRoleRef` - תפקיד משתמש (למנוע stale closure)
- `currentSpeakerRef` - דובר נוכחי (למנוע stale closure)

### Data Messages:
- `moderatorInfo` - זיהוי מנחה
- `speakerChange` - שינוי דובר
- `timeAllocations` - סנכרון זמנים
- `participantSelfMuted` - משתתף השתיק עצמו
- `emoji` - שליחת אימוג'י
- `raiseHand` - הרמת יד

### קבצים קריטיים:
- `hooks/useGroupRoom.js` - לוגיקה מרכזית
- `pages/GroupRoom.jsx` - עמוד ראשי
- `components/GroupParticipantVideo.jsx` - תצוגת משתתף

## 📝 API Endpoints

```
GET  /api/token?identity=<name>&room=<room>&role=<moderator|participant>
POST /api/moderator/verify { username, password, roomName }
```