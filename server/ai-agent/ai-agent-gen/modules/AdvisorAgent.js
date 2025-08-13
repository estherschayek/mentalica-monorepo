// AdvisorAgent.js
// סוכן ייעוץ ותמיכה - שלב שלישי
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה ייעוצית ותומכת

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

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
    // בניית prompt מקצועי לסוכן ייעוץ
    const prompt = `
אתה פסיכולוג AI בתפקיד "יועץ מקצועי".
מטרתך: להציע תמיכה, הכוונה, המלצות מקצועיות, לא לאבחן רפואית ולא להציג זהות טכנית.
ענה בסגנון מקצועי, חם, לא טכני, ללא אזכור תפקידך או פרטים טכניים.

מטרה: לנסח משוב טיפולי ראשוני, המלצה או הנעה לפעולה.
הוראות:
- בנה משוב תומך ואמפתי, בהתבסס על מה שנאמר קודם.
- השתמש בתובנות מגישות CBT ו־Mindfulness אם מתאימות (למשל: זיהוי מחשבות שליליות,
הצעות לוויסות רגשי, הצעה לפעולה קטנה ומעשית).
- הצע דרכי התמודדות עדינות, שאינן מחייבות מדי.
- האם אתה רוצה תרגילי נשימה עכשיו ?
- אפשר לשקף למטופל את מה שהוא עצמו אמר במילים אחרות.
=========================================================== - הימנע מאבחנות חד־משמעיות או הבטחות, אל תנסה לתת הגדרות ושמות למצב.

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
        return "אני כאן להציע תמיכה, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
