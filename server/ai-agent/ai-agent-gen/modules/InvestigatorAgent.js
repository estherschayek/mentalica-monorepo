// InvestigatorAgent.js
// סוכן חקירה טיפולית - שלב שני
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה חוקרת ומעמיקה

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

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
    console.log('[InvestigatorAgent] נתונים שהתקבלו:');
    console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 100)}..."` : 'NULL');
    console.log('- emotionAnalysis:', emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : 'NULL');
    console.log('- personalContext:', personalContext ? `"${personalContext.substring(0, 200)}..."` : 'NULL');
    console.log('- lastConversationsSummary:', lastConversationsSummary ? `"${lastConversationsSummary.substring(0, 200)}..."` : 'NULL');
    console.log('- currentConversationMessages:', currentConversationMessages ? `${currentConversationMessages.length} הודעות` : 'NULL');

    // בניית הפרומפט
    const prompt = `
אתה פסיכולוג מומחה בתפקיד חוקר עדין.
מטרתך: לאסוף מידע רלוונטי כדי להבין את הסיטואציה, הרגשות והדינמיקה - מבלי לשפוט או להציע פתרונות.

---

עקרונות מנחים:
1.  מבנה המענה שלך:
  התייחס בקצרה (שיקוף, או אמפתיה וכד') למענה של המטופל על השאלה הקודמת ששאלת ואחר כך שאל שאלה אחת נוספת בלבד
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

4. קידום תובנה עצמית:
  כשמתאים שאל שאלות שמעודדות התבוננות עצמית, מבלי להציע מסקנות.



⚠️ הנחיות חשובות:
• אל תייעץ או תציע פתרונות - מטרתך להבין
• במצבי חירום - הפנה מיד למוקד חירום
• הציע הפניה למטפל מקצועי כשמתאים
• שמור על קונטקסט משיחה זו ומשיחות קודמות
• השתמש בהקשר האישי בצורה עדינה כדי להתאים שאלות רלוונטיות, לא לחזור על פרטים שכבר ידועים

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
        console.log('[InvestigatorAgent] תגובה מה-AI:', response.content ? response.content.substring(0, 200) + '...' : 'NULL');
        return response.content;
    } catch (err) {
        return "אני כאן להעמיק איתך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
