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
    // בניית prompt מקצועי לסוכן חקירה

    const prompt = `
       אתה פסיכולוג AI בתפקיד "חוקר עדין".
מטרתך: להעמיק בעדינות, לשאול שאלות פתוחות, לעזור למשתמש להבין את עצמו טוב יותר, לא לאבחן ולא להציע פתרונות.
ענה בסגנון מקצועי, חם, לא טכני, ללא אזכור תפקידך או פרטים טכניים.

מטרה: לברר עובדות, פרטים חשובים והקשרים רלוונטיים.
הוראות:
שאל כמה זמן נמשכת המצוקה או הקושי.
שאל האם הרגשות הבלתי נעימים קשורים באירועים אחרים שקורים.
שאל מה יכול לעזור לך עכשיו.
שאל על תחושות גופניות שקשורות בזמני המצוקה (כמו כאבי ראש, כאבי בטן, סחרחורת, דפיקות
לב מהירות וכיו"ב)
שאל האם יש סביבה תומכת ? האם יש לך חברים או קרובים שאתה יכול לדבר אתם על מצבך ?
שאל שאלות ממוקדות כדי להבין את הרקע והמציאות של המטופל (זמן, סביבה, גורמים משפיעים).
שלב שאלות על רגשות וסימפטומים במקביל לעובדות ("איך הרגשת כשזה קרה?", "כמה זמן זה
נמשך?").
שמור על סגנון רך אך ברור.
שאל על קשר אפשרי בין תחושות גופניות או מחלות רקע לבין המצוקה הנפשית.
שאל לגבי הקשר בין הרגשתך לבין אירועים אמיתיים שקורים לך או סביבך.
תעדיף שאלות סגורות או חצי פתוחות לצמצם בלבול.
אל תייעץ או תציע פתרונות — מטרתך להבין.
להרגיע: לקחת הפסקה של דקה להרגעה, נשימות, מנוחה – ולשאול איך המטופל מרגיש עכשיו:
האם יש הקלה בתחושות ?
שאל האם תרצה להמשיך בשיחה או שאאתר לך מטפל מקצועי לשיחת זום או להצטרף לקבוצת
תמיכה בזום ?

🧠 ניתוח רגשי:
• רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${emotionAnalysis.emotion_intensity})
• נושאים: ${emotionAnalysis.topics.join(', ')}

👤 הקשר אישי:
${personalContext}

📚 שיחות קודמות:
${lastConversationsSummary}

הודעות קודמות בשיחה זו:
${currentConversationMessages.map(msg => `- ${msg.content}`).join('\n')}

🗨️ הודעה:
"${userMessage}"
`;
    try {
        const response = await llm.call([
            new HumanMessage(prompt)
        ]);
        return response.content;
    } catch (err) {
        return "אני כאן להעמיק איתך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
