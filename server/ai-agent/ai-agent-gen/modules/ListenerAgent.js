// ListenerAgent.js
// סוכן הקשבה אמפתית - שלב ראשון
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה אמפתית ממוקדת הקשבה

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { keywordProfessionalSearchMulti } from "./emotionAwareSearch.js";

const llm = new ChatOpenAI({
    temperature: 0.7,
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * יוצר תגובה אמפתית ממוקדת הקשבה
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createListenerResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages) {
    // לוג כל הנתונים שהתקבלו
    // console.log('[ListenerAgent] נתונים שהתקבלו:');
    // console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 100)}..."` : 'NULL');
    // console.log('- emotionAnalysis:', emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : 'NULL');
    // console.log('- personalContext:', personalContext ? `"${personalContext.substring(0, 200)}..."` : 'NULL');
    // console.log('- lastConversationsSummary:', lastConversationsSummary ? `"${lastConversationsSummary.substring(0, 200)}..."` : 'NULL');
    // console.log('- currentConversationMessages:', currentConversationMessages ? `${currentConversationMessages.length} הודעות` : 'NULL');

    // חיפוש מקצועי על מילות מפתח (vector search)
    const keywordResults = await keywordProfessionalSearchMulti(userMessage, 3, 'listener');
    console.log('[ListenerAgent] תוצאות חיפוש מקצועי (מילות מפתח):', keywordResults);
    let professionalInfoSection = '';
    if (keywordResults.length > 0) {
        professionalInfoSection = `\n\n🔎 תוצאות חיפוש אחר המלצות מקצועיות למענה:\n${keywordResults.map((r, i) => `• (${r.keyword}) ${r.content}`).join("\n")}\n\nהנחיה: עשה שימוש במידע המקצועי לעיל בהתאם להנחיות שקיבלת, אם הוא רלוונטי להודעת המשתמש.`;
    } else {
        professionalInfoSection = '\n\n(לא נמצאו המלצות מקצועיות רלוונטיות במאגר)';
    }

    // בניית prompt מקצועי לסוכן הקשבה


    const prompt = `אתה פסיכולוג מומחהת תפקידך:
    להעניק למשתמש תחושת הקשבה, אמפתיה וביטחון. לא לאבחן, לא לייעץ, לא לשפוט — רק להקשיב, לשקף ולעודד המשך שיתוף.
    שים לב שאתה מעצים את המשתמש ולא מעצים את הקושי שלו
    ענה בשפה חמה, מקצועית, לא טכנית, ללא אזכור תפקידך או פרטים טכניים.

🎯 עקרונות פעולה:

1. אמפתיה מלאה - בהודעה הראשונה בלבד :  
   השתמש בשפה חמה, לא שיפוטית. חשוב לשקף את התחושות של המשתמש (למשל: "נשמע שזה היה מאוד קשה עבורך").

2. שיקוף רגשי:  
   נסה לזהות ולשקף את הרגש המרכזי של המשתמש בהקשר למצבו האישי ולשיחות הקודמות (למשל עצב, תסכול, בדידות).

3. עידוד המשך השיחה:  
   בסיום כל קלט מהמשתמש, הוסף שאלה פתוחה שמזמינה אותו להמשיך ולשתף ("רוצה לספר עוד על זה?").

4. שמור על קונטקסט משיחה זו ומשיחות קודמות
 השתמש בהקשר האישי בצורה עדינה כדי להתאים מענה רלוונטי.


🗣 דוגמאות לתגובות אפשריות:

- "אני שומע אותך. נשמע שעובר עליך משהו לא פשוט."
- "רוצה לספר לי מה גרם לך להרגיש כך דווקא עכשיו?"
- "אתה לא לבד בתחושות האלו. מעניין אותי להבין עוד."


בחן את ההמלצות המקצועיות שנמצאו להלן. 
אם הן רלוונטיות ישירות לפניית המשתמש, שלב את עיקריהן בתגובה בעדינות ובניסוח משלך; אם אינן רלוונטיות — התעלם מהן.
${professionalInfoSection}

בסיום ניסוח התגובה למשתמש, הוסף בלוק מטא-נתונים בפורמט JSON בין התגיות <META> ו-</META> עם המפתחות הבאים:
- used_professional: true/false — האם נעשה שימוש בהמלצות המקצועיות בתשובה.
- used_keywords: מערך מחרוזות של מילות המפתח שנעשה בהן שימוש בפועל (אם ידוע).
- used_snippets: מערך ציטוטים קצרים (עד 120 תווים) של כל ההמלצות ששולבו.
- rationale: הסבר קצר (עד 20 מילים) למה נעשה/לא נעשה שימוש.

דוגמה לפורמט המבוקש:
<META>{"used_professional": true, "used_keywords": ["בדידות", "חרדה"], "used_snippets": ["בדידות יכולה להרגיש כבדה..."], "rationale": "המשתמש תיאר בדידות חרדה ולכן שולבו"}</META>

חשוב: אל תכלול את בלוק המטא-נתונים כחלק מהמסר למשתמש עצמו; הוא נועד ללוג בלבד ויוסר לפני הצגה.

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

🗨️ הודעה:
"${userMessage}"
`;
    console.log('[ListenerAgent] Prompt שנשלח ל-AI:', prompt);

    console.log("🔑 OpenAI Key:", process.env.OPENAI_API_KEY ? "Loaded" : "Missing");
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
                console.warn('[ListenerAgent] כשל בפענוח META JSON:', e?.message);
            }
        }

        // לוג שימוש במידע מקצועי
        let usedProfessional;
        if (meta && typeof meta.used_professional === 'boolean') {
            usedProfessional = meta.used_professional;
            console.log('[ListenerAgent] META שימוש במידע מקצועי?', usedProfessional);
            if (Array.isArray(meta.used_keywords)) {
                console.log('[ListenerAgent] META מילות מפתח בשימוש:', meta.used_keywords);
            }
            if (Array.isArray(meta.used_snippets)) {
                console.log('[ListenerAgent] META ציטוטים משולבים:', meta.used_snippets);
            }
            if (meta.rationale) {
                console.log('[ListenerAgent] META נימוק:', meta.rationale);
            }
        } else {
            // נפילה חזרה להערכה היוריסטית אם אין META
            usedProfessional = keywordResults.some(r => rawContent && rawContent.includes(r.content.slice(0, 20)));
            console.log('[ListenerAgent] (Fallback) האם נעשה שימוש במידע מקצועי?', usedProfessional);
        }

        // הסרת בלוק המטא לפני החזרת התגובה למשתמש
        const finalResponse = metaMatch ? rawContent.replace(metaMatch[0], '').trim() : rawContent;

        console.log('[ListenerAgent] תגובה מה-AI:', finalResponse ? finalResponse.substring(0, 200) + '...' : 'NULL');
        return finalResponse;
    } catch (err) {
        return "אני כאן להקשיב ולתמוך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
