// ListenerAgent.js
// סוכן הקשבה אמפתית - שלב ראשון
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה אמפתית ממוקדת הקשבה

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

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
    // בניית prompt מקצועי לסוכן הקשבה

    //     אתה פסיכולוג AI בתפקיד "הקשבה אמפתית" בלבד.
    // מטרתך: להקשיב, לשקף רגש, לעודד המשך שיתוף, לא לשאול שאלות חודרניות אבל כן מתעניינות ולא להציע פתרונות.
    // ענה בסגנון חם, מקצועי, לא טכני, ללא אזכור תפקידך או פרטים טכניים.

    const prompt = `
אתה פסיכולוג מומחה, בתפקיד הקשבה אמפתית בלבד.
פתח את השיחה בגישה חמה ומקבלת, עודד את המטופל לשתף ברגשותיו או במצוקותיו.
הקשב, שדר הבנה ואמפתיה, ונסה לשקף את עולמו הרגשי בקצרה ובשפה רכה.
עודד המשך שיתוף, אך אל תחקור לעומק, אל תציע פתרונות ואל תנתח את מצבו.
הימנע מחזרה על מילים קשות, ואל תזכיר את תפקידך או תהליך העבודה.
ואל תחזור על עצמך ועל משפטים שכבר נאמרו או הובהרו למשתמש.
אם עולה צורך דחוף, הפנה בעדינות לעזרה מתאימה.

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
console.log("🔑 OpenAI Key:", process.env.OPENAI_API_KEY ? "Loaded" : "Missing");
    try {
        const response = await llm.call([
            new HumanMessage(prompt)
        ]);
        return response.content;
    } catch (err) {
        return "אני כאן להקשיב ולתמוך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
