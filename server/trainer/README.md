# 🧠 Mentalica Chatflow Backend – תמיכה במבנה היברידי, אימות משתמשים וחיפוש שיחות

שרת Node.js המיישם מבנה מודולרי ומתקדם לניהול שיחות, עם תמיכה ב:
- יצירת ושמירת מבני שיחה היברידיים
- חיפוש שיחות לפי נושא, תת־נושא, מגדר וגיל
- אימות משתמשים באמצעות קוד חד־פעמי למייל (OTP)

---

## 📦 טכנולוגיות בשימוש

- **Node.js + Express** – שרת HTTP מתקדם
- **MongoDB + Mongoose** – מסד נתונים למסמכים מורכבים
- **nodemailer** – שליחת מיילים (קוד אימות)
- **MVC Structure** – הפרדת שכבות: מודלים, קונטרולרים, ראוטים, שירותים
- **ולידציה היברידית** – אימות מבנה שיחות כולל ענפים פנימיים

---

## 🗂️ מבנה התיקיות

```
server/
├── api/             ← מסלולים ל־OTP ולחיפוש שיחות
├── models/          ← סכמות למסדי נתונים (flows, conversations, otp)
├── controllers/     ← לוגיקת CRUD לשיחות
├── services/        ← ולידציה וביזנס לוג'יק
├── routes/          ← Express Routes
├── utils/           ← עזר לשליחת מיילים (nodemailer)
├── app.js           ← נקודת כניסה לשרת
├── db.js            ← חיבור למסד MongoDB
├── .env             ← משתני סביבה
└── package.json     ← ניהול תלויות
```

---

## 🛠️ התקנה מקומית

1. התקנת תלויות:
```bash
npm install
```

2. יצירת קובץ `.env`:
```
MONGO_URI=mongodb://localhost:27017/chatflow
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_app_password
PORT=3001
```

3. הרצת השרת:
```bash
npm start
```

---

## 🌐 נקודות API

| שיטה | כתובת                            | תיאור |
|------|----------------------------------|--------|
| POST | `/api/flows`                     | יצירת שיחה חדשה (מבנה היברידי) |
| GET  | `/api/flows/:id`                 | שליפת שיחה לפי ID |
| PUT  | `/api/flows/:id`                 | עדכון מלא של שיחה |
| PATCH| `/api/flows/:id`                 | עדכון חלקי של שיחה |
| DELETE| `/api/flows/:id`                | מחיקת שיחה |
| GET  | `/api/flows`                     | שליפת כל השיחות |
| POST | `/api/flows/validate`            | ולידציה של מבנה שיחה |
| GET  | `/api/health`                    | בדיקת תקינות שרת |
| POST | `/api/otp/send`                  | שליחת קוד אימות למייל |
| POST | `/api/otp/verify`                | אימות קוד שנשלח |
| POST | `/api/conversations/search`      | חיפוש שיחות לפי סינון |

---

## 🔐 אימות משתמשים עם OTP

### שליחת קוד למייל:
```bash
curl -X POST http://localhost:3001/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"email":"example@gmail.com"}'
```

### אימות הקוד:
```bash
curl -X POST http://localhost:3001/api/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"email":"example@gmail.com", "code":"123456"}'
```

---

## 🔎 חיפוש שיחות

### שליחה:
```bash
curl -X POST http://localhost:3001/api/conversations/search \
  -H "Content-Type: application/json" \
  -d '{"topic":"חרדה","gender":"נקבה","ageRange":"15-18"}'
```

### תגובה:
```json
[
  {
    "topic": "חרדה",
    "subtopic": "חרדה כללית",
    "gender": "נקבה",
    "ageRange": "15-18",
    "content": "אני מרגישה לחוצה לקראת מבחנים"
  }
]
```

---

## 🧪 דוגמת יצירת שיחה היברידית

```http
POST /api/flows
Content-Type: application/json
```

```json
{
  "id": "flow-123",
  "name": "התמודדות עם לחץ",
  "description": "שיחה לטיפול בלחץ",
  "audience": "מטופלים",
  "topic": "בריאות נפש",
  "subTopic": "התמודדות עם לחץ",
  "metadata": {
    "createdBy": "therapist-123",
    "specialty": "psychology"
  },
  "actions": [
    {
      "id": "welcome",
      "type": "message",
      "content": { "text": "שלום, איך אתה מרגיש?" }
    },
    {
      "id": "feeling-choice",
      "type": "choice",
      "content": {
        "question": "איך אתה מרגיש כרגע?",
        "options": [
          { "id": "good", "label": "טוב" },
          { "id": "stressed", "label": "לחוץ" }
        ]
      },
      "branches": {
        "good": [
          { "id": "good-response", "type": "message", "content": { "text": "נהדר לשמוע!" } },
          { "id": "good-end", "type": "endConversation", "content": {} }
        ],
        "stressed": [
          { "id": "stress-help", "type": "message", "content": { "text": "אני כאן לעזור לך" } },
          { "id": "stress-end", "type": "endConversation", "content": {} }
        ]
      }
    }
  ]
}
```

---

## ✅ ולידציה אוטומטית למבנה

- בדיקת מזהי אקשנים
- אימות סוגים (`message`, `choice`, `endConversation`)
- בדיקת תקינות ענפים מקוננים
- תאימות למבנים ישנים עם `parentId` ו־`nextActionId`

---

## 💬 תמיכה בקליינט React

- אינטגרציה עם FlowBuilder
- שליחת שיחות והצגתן
- חיפוש שיחות לפי סינון
- אימות משתמשים לפני שימוש

---


