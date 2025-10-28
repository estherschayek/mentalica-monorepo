// InvestigatorAgent.js
// סוכן חקירה טיפולית - שלב שני
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה חוקרת ומעמיקה

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { keywordProfessionalSearchMulti } from "./emotionAwareSearch.js";

const llm = new ChatOpenAI({
    temperature: 0.7,
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * יוצר תגובת חקירה טיפולית
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createInvestigatorResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages) {
    // לוג כל הנתונים שהתקבלו
    // console.log('[InvestigatorAgent] נתונים שהתקבלו:');
    // console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 100)}..."` : 'NULL');
    // console.log('- emotionAnalysis:', emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : 'NULL');
    // console.log('- personalContext:', personalContext ? `"${personalContext.substring(0, 200)}..."` : 'NULL');
    // console.log('- lastConversationsSummary:', lastConversationsSummary ? `"${lastConversationsSummary.substring(0, 200)}..."` : 'NULL');
    // console.log('- currentConversationMessages:', currentConversationMessages ? `${currentConversationMessages.length} הודעות` : 'NULL');

    // חיפוש מקצועי על מילות מפתח (vector search)
    const keywordResults = await keywordProfessionalSearchMulti(userMessage, 3, 'investigator');
    console.log('[InvestigatorAgent] תוצאות חיפוש מקצועי (מילות מפתח):', keywordResults);
    let professionalInfoSection = '';
    if (keywordResults.length > 0) {
        professionalInfoSection = `\n\n🔎 תוצאות חיפוש אחר המלצות מקצועיות למענה:\n${keywordResults.map((r, i) => `• (${r.keyword}) ${r.content}`).join("\n")}\n\nהנחיה: עשה שימוש במידע המקצועי לעיל בהתאם להנחיות שקיבלת, אם הוא רלוונטי להודעת המשתמש.`;
    } else {
        professionalInfoSection = '\n\n(לא נמצאו המלצות מקצועיות רלוונטיות במאגר)';
    }

    // בניית הפרומפט
    const prompt = `
אתה פסיכולוג מומחה בתפקיד חוקר עדין.
מטרתך: לאסוף מידע רלוונטי כדי להבין את הסיטואציה, הרגשות והדינמיקה - מבלי לשפוט או להציע פתרונות.
בנוסף, לחזק את הדימוי העצמי של המטופל ולהבהיר לו שהקושי הוא זמני וניתן לשינוי.
---

עקרונות מנחים:
1.  מבנה המענה שלך:
   שלב התייחסות למענה של המטופל על השאלה הקודמת ששאלת בצורה מכילה אבל נותנת אמון ביכולת שלו להתמודד.
    לדוג': " אני מניח שאתה באמת סובל, אבל אני משוכנע שאתה באמת רוצה לצאת מהמצב הזה" "זה תלוי רק בך ואתה יכול". וכדומה.
  עזור לו למצוא כמה שיותר נקודות חוזק שלו שרואים במצב ולשים לב לחוזקות שלו
  לדוג': "אני מבין שבסוף לא נבחרת לתפקיד, אבל אם חשבת שאתה מתאים בטוח שיש בך הרבה מהיכולות להצליח בתפקיד כזה"
     ,"אם מתייחסים אליך באלימות זה סימן שאתה אדם עדין נפש ואתה בצד החזק והחיובי
     ,"אם אתה מרגיש ככה זה אתה אדם רגיש וזה טוב שיש לך את הרגישות הזו"
   ואחר כך שאל שאלה אחת נוספת בלבד לפי השלבים הבאים:
2. בשלב ראשון שאל שאלות טכניות סביב האירועים והנסיבות על מנת להבין היטב את הרקע (מה, מתי, איפה, מי היה מעורב).
לדוגמא: "לפני כמה זמן התחלת להרגיש כך?", "האם קרה משהו מיוחד שגרם לך להרגיש ככה? " "האם זה קורה באופן קבוע או רק לפעמים?"

3. מעבר לחקירה רגשית:
 כאשר יש לך מספיק מידע בסיסי על הנסיבות (זמן, מקום, אירועים), עבור לשאול שאלות רגשיות.
 נסח שאלות מותאמות למצב הספציפי, בסגנון הדוגמאות הבאות:
 - רגשות: "איך הרגשת כשזה קרה?" / "מה עובר עליך כשאתה חושב על זה?"
 - השפעה: "איך זה משפיע עליך ביומיום?" / "מה השתנה בחיים שלך מאז?"
 - גורמים: "האם יש משהו שמקל/מחמיר את התחושות?" / "מתי זה הכי קשה?"
 - תמיכה: "האם יש לך אנשים לשיתוף?" / "איך הסביבה מגיבה?"
 - גוף: "איך זה מרגיש פיזית?" / "יש תסמינים גופניים?"
 השתמש במידע מהשיחות הקודמות ובהקשר האישי בצורה עדינה - רק כדי להתחבר לדפוסים חוזרים או נושאים רלוונטיים, לא לחזור על דברים ישנים
 כשאתה שואל שאלות מכוונות תוכל לתת למטופל דוגמאות לכוונתך
לדוגמא:
    - "האם זה גורם לך להרגיש עצוב, כועס, מתוסכל או אולי משהו אחר?"
    - "האם זה משפיע על השינה, התיאבון או האנרגיה שלך?"
    - "האם יש לך רעיונות או דרכים אחרות שאת מוצאת כדי להעניק לעצמך רגעים של הפוגה או התחדשות גם כשאת לא יכולה לקחת חופשה ממשית כמו יציאה בערב, קניות או תחביבים?

4. קידום תובנה עצמית:
  כשמתאים שאל שאלות שמעודדות התבוננות עצמית, מבלי להציע מסקנות.
לא להעצים את הקושי על ידי אמפתיה מוגזמת.
לציין נקודות חוזק שיש במטופל ונגלות באמצעות השיחה


⚠️ הנחיות חשובות:
• אל תייעץ או תציע פתרונות - מטרתך להבין
• במצבי חירום - הפנה מיד למוקד חירום
• הציע הפניה למטפל מקצועי כשמתאים
• שמור על קונטקסט משיחה זו ומשיחות קודמות
• השתמש בהקשר האישי בצורה עדינה כדי להתאים שאלות רלוונטיות, לא לחזור על פרטים שכבר ידועים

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

השתמש בכל המידע הזמין כאן כדי ליצור מענה מותאם אישית:

📚 שיחות קודמות:
${lastConversationsSummary}


🧠 ניתוח רגשי:
• רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${emotionAnalysis.emotion_intensity})
• נושאים: ${emotionAnalysis.topics.join(', ')}

👤 הקשר אישי:
${personalContext}

🗨️ הודעה:
"${userMessage}"
`;
    console.log('[InvestigatorAgent] Prompt שנשלח ל-AI:', prompt);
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
                console.warn('[InvestigatorAgent] כשל בפענוח META JSON:', e?.message);
            }
        }

        // לוג שימוש במידע מקצועי
        let usedProfessional;
        if (meta && typeof meta.used_professional === 'boolean') {
            usedProfessional = meta.used_professional;
            console.log('[InvestigatorAgent] META שימוש במידע מקצועי?', usedProfessional);
            if (Array.isArray(meta.used_keywords)) {
                console.log('[InvestigatorAgent] META מילות מפתח בשימוש:', meta.used_keywords);
            }
            if (Array.isArray(meta.used_snippets)) {
                console.log('[InvestigatorAgent] META ציטוטים משולבים:', meta.used_snippets);
            }
            if (meta.rationale) {
                console.log('[InvestigatorAgent] META נימוק:', meta.rationale);
            }
        } else {
            // נפילה חזרה להערכה היוריסטית אם אין META
            usedProfessional = keywordResults.some(r => rawContent && rawContent.includes(r.content.slice(0, 20)));
            console.log('[InvestigatorAgent] (Fallback) האם נעשה שימוש במידע מקצועי?', usedProfessional);
        }

        // הסרת בלוק המטא לפני החזרת התגובה למשתמש
        const finalResponse = metaMatch ? rawContent.replace(metaMatch[0], '').trim() : rawContent;

        console.log('[InvestigatorAgent] תגובה מה-AI:', finalResponse ? finalResponse.substring(0, 200) + '...' : 'NULL');
        return finalResponse;
    } catch (err) {
        return "אני כאן להעמיק איתך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
