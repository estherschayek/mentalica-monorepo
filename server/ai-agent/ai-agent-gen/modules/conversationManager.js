// conversationManager.js
// יוצר תקציר שיחה איכותי עם AI

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({
    temperature: 0.5,
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * יוצר תקציר שיחה איכותי על בסיס כל ההודעות בשיחה
 * @param {Array} messages - כל הודעות השיחה (user/agent)
 * @param {string} currentStep - שלב שיחה נוכחי
 * @param {Date} startedAt - תאריך התחלת שיחה
 * @param {Date} lastMessageAt - תאריך הודעה אחרונה
 * @returns {Promise<object>} summaryObj
 */
export async function generateConversationSummary(messages, currentStep, startedAt, lastMessageAt) {
    // הכנה לפורמט קריא ל-LLM
    const formattedMessages = messages.map(msg => {
        return `[${msg.type === 'agent' ? 'סוכן' : 'משתמש'}] ${msg.timestamp ? new Date(msg.timestamp).toLocaleString('he-IL') : ''}: ${msg.content}`;
    }).join('\n');

    const prompt = `סכם את השיחה הבאה לפי מבנה ברור:
1. כותרת שיחה (משפט אחד שמייצג את עיקר השיחה)
2. נושא מרכזי
3. רגשות עיקריים שזוהו (בעיקר מהודעות "מקשיב")
4. מידע שנאסף (בעיקר מהודעות "חוקר")
5. ייעוץ שניתן (אם ניתן, מהודעות "יועץ")
6. שלב שיחה נוכחי
7. מספר הודעות כולל
8. תאריך התחלת שיחה
9. תאריך הודעה אחרונה

הודעות השיחה:
${formattedMessages}

החזר תשובה במבנה JSON עם שדות: title, mainTopic, mainEmotions, collectedInfo, advice, currentStep, messageCount, startedAt, lastMessageAt`;

    try {
        const response = await llm.call([new HumanMessage(prompt)]);
        const content = response.content || response.text || "";
        console.log('[generateConversationSummary] LLM raw response:', content);
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const summary = JSON.parse(jsonMatch[0]);
            // הוספת שדות טכניים אם חסרים
            summary.messageCount = messages.length;
            summary.startedAt = startedAt ? new Date(startedAt).toISOString() : null;
            summary.lastMessageAt = lastMessageAt ? new Date(lastMessageAt).toISOString() : null;
            summary.currentStep = currentStep;
            return summary;
        } else {
            console.error('[generateConversationSummary] לא נמצא JSON תקין בתשובת המודל:', content);
            throw new Error("לא נמצא JSON תקין בתשובת המודל");
        }
    } catch (err) {
        console.error('[generateConversationSummary] שגיאה ביצירת תקציר:', err.message);
        // fallback בסיסי
        return {
            title: 'שיחה ללא כותרת',
            mainTopic: '',
            mainEmotions: [],
            collectedInfo: '',
            advice: '',
            currentStep: currentStep,
            messageCount: messages.length,
            startedAt: startedAt ? new Date(startedAt).toISOString() : null,
            lastMessageAt: lastMessageAt ? new Date(lastMessageAt).toISOString() : null
        };
    }
}

export default {
    generateConversationSummary
};

// empathyAgent.js: יש להוסיף לוג לפני ניתוב לסוכן
// (הקוד בפועל נמצא ב-empathyAgent.js, אך כאן דוגמה עקרונית)
// console.log(`[AGENT] שלב שיחה: ${conversationStep} (userId: ${userId})`);
