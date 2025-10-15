# 📚 מדריך יבוא מאמרים ל-Weaviate

סקריפט זה מאפשר יבוא מאמרים טיפוליים ל-Weaviate במטרה לשפר את מאגר הידע של הסוכן הטיפולי.

## 🎯 תכונות

✅ **יבוא אוטומטי מלינקים** - שליפת תוכן מאתרי אינטרנט  
✅ **חלוקה חכמה לחלקים** - מחלק טקסט ארוך לחלקים אופטימליים  
✅ **קטגוריזציה לפי נושאים** - מקטלג כל מאמר לפי נושא רגשי/טיפולי  
✅ **תמיכה בפורמטים** - CSV, JSON או טבלה מובנית בקוד  
✅ **יצירת embeddings** - ממיר טקסט לוקטורים באמצעות OpenAI  
✅ **ניהול שגיאות מתקדם** - דיווח מפורט על הצלחות וכשלים  

## 📋 דרישות מוקדמות

### 1. וודא שה-Weaviate רץ
```bash
# בדוק שה-docker של weaviate רץ
docker ps | grep weaviate
```

### 2. הגדר משתני סביבה
ודא שיש לך את הקובץ `.env` עם:
```bash
OPENAI_API_KEY=your_openai_api_key_here
WEAVIATE_SCHEME=http
WEAVIATE_HOST=localhost:8080
WEAVIATE_API_KEY=optional_if_using_cloud_weaviate
```

## 🚀 הפעלה

### אופציה 1: טבלה מובנית (הכי פשוט)
```bash
npm run import-articles
```

### אופציה 2: מקובץ JSON
```bash
npm run import-articles-json path/to/articles.json
```

### אופציה 3: מקובץ CSV
```bash 
npm run import-articles-csv path/to/articles.csv
```

### אופציה 4: הפעלה ישירה עם פרמטרים
```bash
# טבלה מובנית
node scripts/import-articles-to-weaviate.js --inline

# מקובץ JSON
node scripts/import-articles-to-weaviate.js --json data/articles.json

# מקובץ CSV  
node scripts/import-articles-to-weaviate.js --file data/articles.csv
```

## 📊 פורמט הנתונים

### JSON Format
```json
[
  {
    "topic": "חרדה",
    "articles": [
      {
        "title": "חרדה – מה זה ואיך מתמודדים",
        "url": "https://www.betipulnet.co.il/articles/anxiety/",
        "source": "בטיפולנט"
      }
    ]
  }
]
```

### CSV Format
```csv
topic,title,url,source
חרדה,חרדה – מה זה ואיך מתמודדים,https://www.betipulnet.co.il/articles/anxiety/,בטיפולנט
כעס,ניהול כעסים,https://www.betipulnet.co.il/page/anger_management/,בטיפולנט
```

## 📈 תהליך היבוא

1. **בדיקת Schema** - בודק ויוצר את המבנה הנדרש ב-Weaviate
2. **שליפת תוכן** - מוריד את התוכן מכל לינק
3. **ניקוי טקסט** - מסיר HTML ומנקה את הטקסט  
4. **חלוקה לחלקים** - מחלק טקסט ארוך לחלקים של 1500 תווים
5. **יצירת Embeddings** - ממיר כל חלק לוקטור
6. **שמירה ב-Weaviate** - מכניס את הנתונים למאגר הווקטורי

## 🎛️ הגדרות מתקדמות

ניתן לערוך את הסקריפט לשינוי:
- **גודל החלקים**: `chunkSize: 1500`
- **חפיפה בין חלקים**: `chunkOverlap: 200`  
- **מודל Embeddings**: `text-embedding-ada-002`
- **זמן המתנה בין בקשות**: `setTimeout(100ms)`

## 🔍 בדיקת התוצאות

אחרי היבוא, ניתן לבדוק ב-Weaviate Console:
```bash
# פתח דפדפן ב:
http://localhost:8080

# או בדוק דרך API:
curl http://localhost:8080/v1/objects?class=TherapyKnowledge&limit=5
```

## ❌ פתרון בעיות נפוצות

### Weaviate לא מגיב
```bash
# בדוק שה-container רץ
docker ps

# הפעל מחדש
docker-compose restart weaviate
```

### שגיאת OPENAI_API_KEY
```bash
# ודא שהמפתח קיים
echo $OPENAI_API_KEY

# או בדוק בקובץ .env
```

### רשת איטית / timeouts
- הגדל את timeout ב-script
- הגדל את ההמתנה בין בקשות
- בדוק חיבור לאינטרנט

## 📊 דוח לדוגמה

```
🚀 מתחיל תהליך יבוא מאמרים ל-Weaviate
=====================================
🔧 בודק וליצור schema ב-Weaviate...
✅ Schema כבר קיים

🎯 מעבד נושא: "חרדה"
====================
📄 מעבד מאמר: "חרדה – מה זה ואיך מתמודדים"
  📥 שולף תוכן מ: https://www.betipulnet.co.il/articles/anxiety/
  ✅ נשלף תוכן (3420 תווים)
  📑 חולק ל-3 חלקים
  ✅ חלק 1/3 נשמר
  ✅ חלק 2/3 נשמר  
  ✅ חלק 3/3 נשמר
  🎉 הושלם! 3/3 חלקים נשמרו

🎉 תהליך היבוא הושלם!
========================
📊 סטטיסטיקות:
   • סה״כ מאמרים: 15
   • מאמרים שנשמרו בהצלחה: 14
   • סה״כ חלקי טקסט שנשמרו: 67
   • אחוז הצלחה: 93%
```

## 🔮 שיפורים עתידיים

- תמיכה בעוד פורמטי קלט
- דחיקת כפילויות אוטומטית  
- עדכון תוכן קיים
- יבוא מ-RSS feeds
- תמיכה בתמונות ווידאו
