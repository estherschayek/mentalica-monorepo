# 🧠 מנטליקה - סוכן תמיכה רגשית

## תיאור המערכת

מנטליקה היא מערכת AI מתקדמת לתמיכה רגשית שמשתמשת ב-OpenAI, Weaviate ו-LangChain כדי לספק תמיכה מותאמת אישית.

## איך המערכת עובדת

1. **טעינת שיחות קודמות** - המערכת שומרת תקציר של שיחות קודמות עם כל משתמש ב-MongoDB
2. **ניהול Sessions חכם** - זיהוי תחילת וסיום שיחות עם בקשת אישור ו-timeout אוטומטי
3. **קבלת שאלה** - המשתמש שולח הודעה דרך הAPI
4. **בדיקה במסד הנתונים** - המערכת מחפשת תוכן רלוונטי ב-Weaviate
5. **שילוב עם שיחות קודמות** - המערכת משלבת את הידע המקצועי עם ההיסטוריה האישית
6. **מענה חכם** - OpenAI מייצר תגובה מותאמת אישית (או fallback מקומי)
7. **שמירת תקציר ב-MongoDB** - המערכת שומרת תקציר של השיחה בזמן אמת
8. **זיהוי סיום חכם** - המערכת מבקשת אישור לפני סיום ומנהלת timeout של 15 דקות

## 🔄 ניהול Sessions

המערכת כוללת מערכת חכמה לניהול sessions:

### זיהוי תחילת שיחה
- כל הודעה ראשונה או אחרי סיום session מתחילה session חדש
- המערכת שומרת timestamp של תחילת השיחה

### זיהוי סיום שיחה - מתקדם ואינטליגנטי
המערכת כוללת מנגנון דו-שלבי לסיום שיחות:

**שלב 1 - זיהוי בקשת סיום:**
המערכת מזהה מילות/ביטויי סיום כמו:
- "תודה", "תודה רבה", "תודה על השיחה"
- "להתראות", "שלום", "ביי"
- "סיום", "סיימנו", "די לעכשיו"
- "אני הולך/הולכת", "אני צריך ללכת"
- "זה הכל", "זהו"
- "עזרת לי הרבה", "אני מרגיש טוב יותר"

**שלב 2 - בקשת אישור:**
לאחר זיהוי מילות סיום, המערכת שואלת באופן עדין: *"נראה לי שאתה רוצה לסיים את השיחה שלנו. האם אתה בטוח?"*

**תגובות המשתמש:**
- ✅ **אישור** ("כן", "בטח") → סיום השיחה עם הודעת סיכום
- ❌ **ביטול** ("לא", "אני רוצה להמשיך") → המשך השיחה
- ❓ **לא ברור** → בקשת הבהרה נוספת

**Timeout אוטומטי:**
- המערכת מסיימת שיחה אוטומטית אחרי **15 דקות** של חוסר פעילות
- בדיקה בכל הודעה חדשה + API נפרד לבדיקה כללית

### מבנה התקציר המשופר - MongoDB
```json
{
  "userId": "user_123",
  "dominant_emotion": "רגש עיקרי נוכחי",
  "main_topics": ["נושאים כלליים"],
  "emotion_keywords": ["מילות מפתח רגשיות"],
  "questions_asked": ["10 הודעות אחרונות"],
  "notable_user_responses": ["10 תגובות אחרונות"],
  "conversation_count": "מספר הודעות כולל",
  "session_count": "מספר sessions שהסתיימו",
  "last_updated": "עדכון אחרון",
  "last_session_end": "זמן סיום session אחרון",
  "awaiting_end_confirmation": false,
  "current_session": {
    "start_time": "תחילת session נוכחי",
    "messages": [
      {
        "timestamp": "2025-07-09T10:15:00Z",
        "user_message": "אני חרד",
        "agent_response": "אני מבין שאתה חרד...",
        "emotion": "חרד"
      }
    ]
  },
  "session_history": [
    {
      "session_id": 1,
      "start_time": "2025-07-09T10:00:00Z",
      "end_time": "2025-07-09T10:30:00Z",
      "message_count": 8,
      "main_emotion": "חרד",
      "topics_discussed": ["עבודה", "חרדה"]
    }
  ]
}
```

## הפעלת המערכת

### 1. הגדרת סביבת הפיתוח

```bash
# התקנת dependencies
npm install

# הגדרת משתני סביבה
# צור קובץ .env עם המשתנים הבאים:
OPENAI_API_KEY=your_openai_api_key
WEAVIATE_SCHEME=http
WEAVIATE_HOST=localhost:8080
WEAVIATE_API_KEY=your_weaviate_api_key (אופציונלי)
MONGODB_URI=mongodb://localhost:27017/mentalica
MONGODB_DB=mentalica
WEAVIATE_API_KEY=your_weaviate_api_key (אופציונלי)
```

### 2. הפעלת MongoDB

```bash
# אופציה 1: MongoDB מקומי
# התקן MongoDB Community Edition מהאתר הרשמי
# הפעל: mongod

# אופציה 2: MongoDB עם Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# אופציה 3: MongoDB Atlas (Cloud)
# צור חשבון ב-https://cloud.mongodb.com
# קבל connection string ועדכן את MONGODB_URI ב-.env
```

### 3. הפעלת Weaviate

```bash
cd ../weaviate
docker-compose up -d
```

### 4. המערכת פועלת ללא Weaviate במצב Fallback

המערכת החדשה פועלת ללא צורך בטעינת ידע מראש - היא משתמשת בידע מקומי במצב fallback.

### 5. הפעלת השרת

```bash
# הפעלת השרת
npm start

# או במצב פיתוח
npm run dev
```

### 6. בדיקת המערכת

```bash
# בדיקת המערכת החדשה המתקדמת (מומלץ)
npm run test-advanced

# בדיקת המערכת הישנה (legacy)
npm run test-system
```

## API Endpoints

### POST /api/chat/send
שליחת הודעה לסוכן

**Request Body:**
```json
{
  "userId": "user_123",
  "message": "אני מרגיש חרד"
}
```

**Response:**
```json
{
  "success": true,
  "response": "אני מבין שאתה מרגיש חרד... [תגובה מפורטת]",
  "timestamp": "2025-07-09T10:30:00.000Z"
}
```

### GET /api/chat/sessions/:userId
קבלת היסטוריית sessions של משתמש

**Response:**
```json
{
  "success": true,
  "user_id": "user_123",
  "total_sessions": 3,
  "session_history": [
    {
      "session_id": 1,
      "start_time": "2025-07-09T10:00:00Z",
      "end_time": "2025-07-09T10:30:00Z",
      "message_count": 8,
      "main_emotion": "חרד",
      "topics_discussed": ["עבודה"]
    }
  ],
  "current_session_active": true,
  "current_session_messages": 3,
  "last_session_end": "2025-07-09T10:30:00Z"
}
```

### POST /api/chat/reset-session/:userId
איפוס session נוכחי (במקרה של תקלה)

**Response:**
```json
{
  "success": true,
  "message": "Session נוכחי אופס בהצלחה"
}
```

### POST /api/chat/check-timeouts
בדיקת timeouts לכל המשתמשים (ניהול אוטומטי)

**Response:**
```json
{
  "success": true,
  "message": "נבדקו timeouts לכל המשתמשים",
  "timeouts_processed": 2
}
```

### GET /health
בדיקת סטטוס השרת

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-07-09T10:30:00.000Z",
  "service": "Mentalica Backend"
}
```

## מבנה הקבצים

```
agent server/
├── index.js                    # שרת הראשי
├── modules/
│   ├── empathyAgent.js         # לוגיקה עיקרית של הסוכן - המערכת החדשה
│   ├── summaryStore.js         # ניהול תקצירים ב-MongoDB (legacy support)
│   ├── conversationStore.js    # ניהול שיחות מלאות ופרופילי משתמשים
│   └── emotionAwareSearch.js   # חיפוש מקצועי לפי רגש ונושא
├── routes/
│   └── chat.js                 # API routes מעודכן למערכת החדשה
├── test-system.js              # בדיקת המערכת הישנה (legacy)
├── test-advanced-system.js     # בדיקת המערכת החדשה המתקדמת
└── package.json
```

## תכונות המערכת

### 🧠 זיכרון אישי מתקדם - MongoDB
- המערכת זוכרת שיחות קודמות עם כל משתמש ב-MongoDB
- שמירת רגש דומיננטי, נושאים מרכזיים ומילות מפתח
- התאמת התגובות לפי ההיסטוריה האישית
- **ניהול sessions**: הפרדה בין שיחות שונות עם תקצירים מפורטים
- **אחסון מהיר וחכם**: רק 10 הודעות אחרונות בזיכרון המהיר

### 📚 ידע מקצועי מתקדם
- 50+ פריטי ידע טיפולי מקצועי
- דוגמאות שיחות אמיתיות עם תגובות מתאימות
- טכניקות CBT, מיינדפולנס וטיפולים מוכחים
- התמודדות עם מצבי חירום רגשיים

### 🎯 חיפוש סמנטי
- מיפוי וקטורי של תוכן באמצעות OpenAI Embeddings
- חיפוש תוכן רלוונטי בזמן אמת
- שילוב ידע כללי עם מקרה ספציפי

### 🔍 ניתוח רגשי
- זיהוי רגש דומיננטי בהודעות
- מיפוי נושאים מרכזיים
- מעקב אחר שינויים רגשיים לאורך זמן

## Scripts זמינים

```bash
# הפעלת השרת
npm start                    # הפעלה רגילה
npm run dev                 # הפעלה עם nodemon

# בדיקות
npm run test-system        # בדיקת המערכת הישנה (legacy)
npm run test-sessions      # בדיקת תכונות ניהול sessions (legacy)  
npm run test-advanced      # בדיקת המערכת החדשה המתקדמת (מומלץ)
```

## 🔧 תכונות חדשות - ניהול Sessions מתקדם

### 🤝 סיום שיחה חכם ואינטראקטיבי
המערכת כוללת מנגנון דו-שלבי לסיום שיחות:

```javascript
// דוגמה לתהליך הסיום:
// 1. משתמש: "תודה רבה, אני הולך"
// 2. מערכת: "נראה לי שאתה רוצה לסיים... האם אתה בטוח?"
// 3. משתמש: "כן" → סיום מלא עם הודעת פרידה מותאמת
//    או "לא" → המשך השיחה ללא הפרעה
```

### ⏰ ניהול זמן אוטומטי
- **Timeout של 15 דקות**: המערכת מסיימת שיחה אוטומטית אחרי חוסר פעילות
- **בדיקה אוטומטית**: בכל הודעה חדשה מתבצעת בדיקת timeout
- **API לניהול**: endpoint נפרד לבדיקת timeouts של כל המשתמשים

### 🗄️ אחסון ב-MongoDB
- **מעבר מלא מקבצי JSON ל-MongoDB**: ביצועים טובים יותר ואבטחה מתקדמת
- **שמירה מובנית**: כל ההיסטוריה נשמרת אוטומטית ללא צורך בניהול קבצים
- **גיבוי וסינכרון**: MongoDB מספק גיבוי אוטומטי ושיתוף בין שרתים

### 📊 ניהול היסטוריה מתקדם
- **הגבלת זיכרון**: רק 10 הודעות אחרונות במטמון המהיר לביצועים מיטביים
- **ארכיון sessions**: כל session שמסתיים נשמר בהיסטוריה המפורטת עם metadata
- **מעקב אחר התקדמות**: ניתן לעקוב אחר שיפור במצב הרוח לאורך זמן

### 🔌 API מורחב לניהול
```bash
# קבלת היסטוריית sessions עם פירוט מלא
curl -X GET http://localhost:3001/api/chat/sessions/user123

# איפוס session נוכחי (במקרה חירום או תקלה)
curl -X POST http://localhost:3001/api/chat/reset-session/user123

# בדיקת timeouts לכל המשתמשים (ניהול מערכת)
curl -X POST http://localhost:3001/api/chat/check-timeouts
```
