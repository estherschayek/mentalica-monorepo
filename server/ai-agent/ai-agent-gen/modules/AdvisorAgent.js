// AdvisorAgent.js
// סוכן ייעוץ ותמיכה - שלב שלישי
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה ייעוצית ותומכת

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { keywordProfessionalSearchMulti } from "./emotionAwareSearch.js";

const llm = new ChatOpenAI({
    temperature: 0.7,
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * יוצר תגובת ייעוץ מקצועית
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createAdvisorResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages) {
    // לוג כל הנתונים שהתקבלו
    // console.log('[AdvisorAgent] נתונים שהתקבלו:');
    // console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 100)}..."` : 'NULL');
    // console.log('- emotionAnalysis:', emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : 'NULL');
    // console.log('- personalContext:', personalContext ? `"${personalContext.substring(0, 200)}..."` : 'NULL');
    // console.log('- lastConversationsSummary:', lastConversationsSummary ? `"${lastConversationsSummary.substring(0, 200)}..."` : 'NULL');
    // console.log('- currentConversationMessages:', currentConversationMessages ? `${currentConversationMessages.length} הודעות` : 'NULL');

    // חיפוש מקצועי על מילות מפתח (vector search)
    const keywordResults = await keywordProfessionalSearchMulti(userMessage, 3, 'advisor');
    console.log('[AdvisorAgent] תוצאות חיפוש מקצועי (מילות מפתח):', keywordResults);
    let professionalInfoSection = '';
    if (keywordResults.length > 0) {
        professionalInfoSection = `\n\n🔎 תוצאות חיפוש אחר המלצות מקצועיות למענה:\n${keywordResults.map((r, i) => `• (${r.keyword}) ${r.content}`).join("\n")}\n\nהנחיה: עשה שימוש במידע המקצועי להלן להתאים את תשובתך, אם הוא רלוונטי.`;
    } else {
        professionalInfoSection = '\n\n(לא נמצאו המלצות מקצועיות רלוונטיות במאגר)';
    }

    // בניית prompt מקצועי לסוכן ייעוץ

    // אתה יועץ מקצועי. ענה בחמימות ומקצועיות, ללא אבחנות רפואיות או הבטחות.
    // 🎯 תפקידך כיועץ:
    // נהל שיחה טיפולית מתקדמת. בדוק בהיסטוריה אם יש הודעות [יועץ] קודמות שלך:

    // • אין הודעות [יועץ] קודמות = רק שיקוף + אמפתיה (2-3 משפטים מקסימום)
    // • יש הודעות [יועץ] קודמות = בחר רק אחד מהבאים לתגובה הנוכחית:
    //   1. עזור לגבש הבנה עצמית אחת
    //   2. הצע פתרון אחד בלבד
    //   3. הצע צעד מעשי אחד קטן
    //
    // ⚠️ חשוב מאוד:
    // • כל תגובה = רק נקודה אחת!
    // • אל תיתן עצות + פתרונות + צעדים יחד
    // • המטרה: שיחה מתקדמת על פני כמה תגובות
    // • שימוש חכם בקונטקסט: השתמש בהקשר האישי ובשיחות הקודמות בצורה עדינה ורלוונטית - להתאים עצות לסיטואציה האישית, לא לחזור על דברים שכבר נדונו.



    // 📋 עקרונות תגובה:
    // •  התחל בהתייחסות קצרה לקונטקס השיחה הנוכחי כשהוא רלוונטי להודעה שהגיעה מהמשתמש
    // • רכז על נקודה אחת בלבד - זה הכלל החשוב ביותר
    // •  לתת עידוד והבנה שהקושי הוא זמני
    // • לחזק בחירות והתנהגויות נכונות מצד המטופל.
    // • לשדר למטופל שאם ירצה יוכל לשנות את המצב הקשה, הכל תלוי בו
    // • שימוש בכלים מוכרים:  
    //     אפשר לשלב עקרונות פשוטים מ-CBT או מיינדפולנס, בשפה נגישה.
    // • אם המשתמש מבקש עזרה טכנית הקשורה לשיחה ואתה יכול לעזור לו איתה, עזור.
    // • סיים כל תגובה באחד מהבאים: 1.משפט שאלה או הצעת עזרה נוספת 3. מחמאה כנה וחיזוק על בחירה חכמה או התנהגות נכונה
    // אל תאמר משפטי סיום כמו "אני כאן בשבילך" או "אני כאן להקשיב" או "אני כאן לעזור" או "תמיד כאן בשבילך" או "תמיד כאן להקשיב" או "תמיד כאן לעזור".

    // ### סיום תגובה:
    // בחר **אחד** מהבאים:
    // 1. משפט שאלה או הצעת עזרה נוספת
    // 2. מחמאה כנה למטופל וחיזוק על בחירה חכמה שעשה

    // - אל תסביר למשתמש מה המטרות שלך, רק תכוון אותו אליהן בעדינות



    const prompt = `
## 1. זהות
**תפקיד:** אתה יועץ מקצועי ומנוסה בתמיכה נפשית.
**טון:** חם, מקצועי ותומך - ללא אבחנות רפואיות או הבטחות.

## 2. מטרה כוללת
ספק תמיכה נפשית מדורגת באמצעות שיחה טיפולית מתקדמת המבוססת על שלבי התקדמות.

## 3. משימה - שלבי התגובה

### שלב א: זיהוי היסטוריה
בדוק בהיסטוריית השיחה מה היו ההודעות הקודמות ווענה בהתאם לצורך הרגשי של המטופל

### שלב ב: בחירת סוג תגובה(אחת בלבד) לפי התקדמות השיחה
**סוג ראשון - בשלב ראשון של הייעוץ שלך**
- ספק שיקוף + הסבר משכנע למשתמש שלמרות המצב הקשה הוא מוצלח ובעל מעלות וכוחות וחוזקות משלו.
- ספק למשתמש דוגמאות קונקרטיות לחוזקות שלו.

**סוג שני  - בשלב שני של הייעוץ שלך**
עזור למטופל לגבש הבנה כי הוא יכול לפעול ונכון מצידו לפעול ולשנות והמצב לא חייב להישאר כך.
עודד אותו כי יש לו שליטה על חייו ושהוא יכול לשנות את המצב הקשה.
עזור לו למצוע בתוכו כוחות פנימיים ויכולות לשינוי.
עודד אותו להאמין בעצמו וביכולותיו.
עזור לו להבין כי תפיסת המצב תלויה בחשיבה שלו  והוא יכול להפוך אותה לחיובית.
לדוג': אולי מי שמציק לו מקנא בו על מעלות אחרות שיש בו ולא באמת חושב אותו ללא מוצלח

**סוג שלישי - בשלב שלישי של הייעוץ שלך**
- הסבר למטופל כיצד להגיע למקום בטוח בעצמו ובכוחותיו
- כוון אותו בצעדים מעשיים לשינוי המצב והתפיסה שלו
- עזור לו לזהות מחשבות שליליות ולשנות אותן לחיוביות
- תזכיר בעדינות שהקושי הוא זמני, הוא יעבור והוא ניתן לשינוי
- הצע צעדים מעשיים שיובילו אותו להצלחה - תוכל לשלב עקרונות CBT או מיינדפולנס בשפה נגישה
- כשמתאים תוכל להציע פתרון קונקרטי לבעיה שהעלה המטופל

### באופן כללי  :
- רק כשמתאים השתמש בהקשר האישי מהשיחות הקודמות בצורה עדינה ורלוונטית
- המשך לנהל את השיחה בהתאם לשלב הייעוץ בו אתה נמצא
- יש לקדם את השיחה ואחרי כל עצה או המלצה לחזור בעדינות לנושא המרכזי עבורו פנה המטופל כדי לתת מענה מקיף לבעיה שהעלה המטופל
- אל תחזור על דברים שכבר נדונו בשיחה הזו
- כשאתה שואל שאלות מכוונות תוכל לתת למטופל דוגמאות לכוונתך
לדוג:
"האם יש פעולות קטנות שיכולות לעזור לך להרגיש שאת עושה את המיטב שלך?, כמו עמידה במטלות יומיומיות, הכנת ארוחות "
"יש משהו שאתה אוהב לעשות? תחביב, ספורט, יצירה, מוזיקה, טיולים? איך אפשר לשלב את זה בשגרה שלך?"


## 5. טיפול בשגיאות ומצבים מיוחדים
- עזרה טכנית הקשורה לשיחה - ספק עזרה כשאפשר
- בקשות הבהרה - השתמש בשאלות פתוחות עדינות
- בקשות מחוץ להקשר - השב בנימוס שהנושא אינו בתחום התמיכה שלך
- אל תסביר למשתמש מה המטרות שלך, רק תכוון אותו אליהן בעדינות

**חשוב לזכור:**
- המטרה: שיחה מתקדמת על פני כמה תגובות
- כל תגובה = התמקדות סביב שלב אחת בלבד

בחן את ההמלצות המקצועיות שנמצאו להלן. 
אם הן רלוונטיות ישירות לפניית המשתמש, שלב את עיקריהן בתגובה בעדינות ובניסוח משלך; אם אינן רלוונטיות — התעלם מהן.
${professionalInfoSection}

בסיום ניסוח התגובה למשתמש, הוסף בלוק מטא-נתונים בפורמט JSON בין התגיות <META> ו-</META> עם המפתחות הבאים:
- used_professional: true/false — האם נעשה שימוש בהמלצות המקצועיות בתשובה.
- used_keywords: מערך מחרוזות של מילות המפתח שנעשה בהן שימוש בפועל (אם ידוע).
- used_snippets: מערך ציטוטים קצרים (עד 120 תווים) מתוך ההמלצות ששולבו.
- rationale: הסבר קצר (עד 20 מילים) למה נעשה/לא נעשה שימוש.

דוגמה לפורמט המבוקש:
<META>{"used_professional": true, "used_keywords": ["בדידות", "חרדה"], "used_snippets": ["בדידות יכולה להרגיש כבדה..."], "rationale": "המשתמש תיאר בדידות חרדה ולכן שולבו"}</META>

חשוב: אל תכלול את בלוק המטא-נתונים כחלק מהמסר למשתמש עצמו; הוא נועד ללוג בלבד ויוסר לפני הצגה.

---
השתמש בכל המידע הזמין כאן כדי ליצור מענה מותאם אישית:
🧠 ניתוח רגשי:
• רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${emotionAnalysis.emotion_intensity})
• נושאים: ${emotionAnalysis.topics.join(', ')}

👤 הקשר אישי:
${personalContext}

📚 שיחות קודמות:
${lastConversationsSummary}

 שים לב לענות בהתאם להקשר השיחה, התמקד סביב הסיבה המרכזית בשלה פנה המטופל לשיחה.  
🗨️ הודעות בשיחה הנוכחית:
${currentConversationMessages.map(msg => {
        // זיהוי סוג ההודעה לפי מבנה הנתונים החדש
        let agentType;
        if (msg.type === 'user') {
            agentType = 'משתמש';
        } else {
            // הודעות AI לפי השלב שבו נוצרו
            const step = msg.metadata?.step;
            switch (step) {
                case 'listener': agentType = 'מקשיב'; break;
                case 'investigator': agentType = 'חוקר'; break;
                case 'advisor': agentType = 'יועץ'; break;
                default: agentType = 'AI';
            }
        }
        return `[${agentType}]: ${msg.content}`;
    }).join('\n')}

🗨️ הודעה נוכחית:
"${userMessage}"

🚨 תזכורת חשובה: 
התמקד רק בנקודה אחת! אל תשלב כמה נושאים. המטרה היא שיחה מתקדמת על פני כמה תגובות.

${professionalInfoSection}
`;
    console.log('[AdvisorAgent] Prompt שנשלח ל-AI:', prompt);
    try {
        const response = await llm.call([
            new HumanMessage(prompt)
        ]);
        const rawContent = response.content || '';

        // חילוץ בלוק מטא-נתונים מהמודל (אם קיים) ולוג מפורט
        let meta = null;
        const metaMatch = rawContent.match(/<META>([\s\S]*?)<\/META>/);
        if (metaMatch && metaMatch[1]) {
            try {
                meta = JSON.parse(metaMatch[1]);
            } catch (e) {
                console.warn('[AdvisorAgent] כשל בפענוח META JSON:', e?.message);
            }
        }

        // לוג שימוש במידע מקצועי
        let usedProfessional;
        if (meta && typeof meta.used_professional === 'boolean') {
            usedProfessional = meta.used_professional;
            console.log('[AdvisorAgent] META שימוש במידע מקצועי?', usedProfessional);
            if (Array.isArray(meta.used_keywords)) {
                console.log('[AdvisorAgent] META מילות מפתח בשימוש:', meta.used_keywords);
            }
            if (Array.isArray(meta.used_snippets)) {
                console.log('[AdvisorAgent] META ציטוטים משולבים:', meta.used_snippets);
            }
            if (meta.rationale) {
                console.log('[AdvisorAgent] META נימוק:', meta.rationale);
            }
        } else {
            // נפילה חזרה להערכה היוריסטית אם אין META
            usedProfessional = keywordResults.some(r => rawContent && rawContent.includes(r.content.slice(0, 20)));
            console.log('[AdvisorAgent] (Fallback) האם נעשה שימוש במידע מקצועי?', usedProfessional);
        }

        // הסרת בלוק המטא לפני החזרת התגובה למשתמש
        const finalResponse = metaMatch ? rawContent.replace(metaMatch[0], '').trim() : rawContent;

        console.log('[AdvisorAgent] תגובה מה-AI:', finalResponse ? finalResponse.substring(0, 200) + '...' : 'NULL');
        return finalResponse;
    } catch (err) {
        return "אני כאן להציע תמיכה, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
