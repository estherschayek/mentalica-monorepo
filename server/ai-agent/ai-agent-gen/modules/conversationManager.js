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
    console.log('[generateConversationSummary] מתחיל ליצור תקציר עבור:', messages.length, 'הודעות');
    // הכנה לפורמט קריא ל-LLM
    const formattedMessages = messages.map(msg => {
        return `[${msg.type === 'agent' ? 'סוכן' : 'משתמש'}] ${msg.timestamp ? new Date(msg.timestamp).toLocaleString('he-IL') : ''}: ${msg.content}`;
    }).join('\n');

    console.log('[generateConversationSummary] הודעות מעוצבות לאורך:', formattedMessages.length, 'תווים');

    const prompt = `אתה מומחה לניתוח שיחות טיפוליות. נתח את השיחה הבאה וסכם אותה בפורמט JSON מובנה.

הוראות:
1. כותרת שיחה - משפט אחד שמייצג את עיקר השיחה
2. נושא מרכזי - הנושא הראשי שעלה בשיחה
3. רגשות עיקריים - כל הרגשות שזוהו, כולל הדומיננטי
4. מידע שנאסף - מה נלמד על המשתמש (מהודעות "חוקר")
5. ייעוץ שניתן - כל המלצה או עצה שניתנה (מהודעות "יועץ")
6. תובנות מפתח - התובנות החשובות ביותר מהשיחה
7. ניתוח הבעיה הספציפית

הודעות השיחה:
${formattedMessages}

החזר תשובה במבנה JSON מדויק זה (השלם כל שדה, אפילו אם ריק):
{
  "title": "כותרת השיחה",
  "mainTopic": "נושא מרכזי", 
  "mainEmotions": ["רשימת רגשות עיקריים"],
  "dominantEmotion": "הרגש הדומיננטי ביותר",
  "mainTopics": ["רשימת נושאים עיקריים"],
  "collectedInfo": "מידע שנאסף על המשתמש",
  "advice": "ייעוץ שניתן למשתמש",
  "keyInsights": ["תובנות מפתח מהשיחה"],
  "currentStep": "${currentStep}",
  "messageCount": ${messages.length},
  "startedAt": "${startedAt ? new Date(startedAt).toISOString() : null}",
  "lastMessageAt": "${lastMessageAt ? new Date(lastMessageAt).toISOString() : null}",
  "currentIssue": {
    "primaryProblem": "הבעיה העיקרית שהועלתה",
    "problemDuration": "משך הבעיה אם הוזכר", 
    "severity": רמת_חומרה_1_עד_10_או_null,
    "triggers": ["טריגרים שזוהו"],
    "copingStrategies": ["אסטרטגיות התמודדות שהוזכרו"],
    "previousTreatments": ["טיפולים קודמים שהוזכרו"],
    "goals": ["מטרות שהמשתמש הציב"],
    "sessionBackground": "רקע נוסף לשיחה"
  }
}

חשוב: אל תשאיר שדות ריקים. אם אין מידע, השתמש ב-null למחרוזות או במערך ריק למערכים.`;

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

            // וידוא שהשדות קיימים (fallback אם ה-AI לא החזיר אותם)
            summary.dominantEmotion = summary.dominantEmotion || (summary.mainEmotions && summary.mainEmotions[0]) || null;
            summary.mainTopics = summary.mainTopics || (summary.mainTopic ? [summary.mainTopic] : []);
            summary.keyInsights = summary.keyInsights || [];
            summary.advice = summary.advice || null;

            console.log('[generateConversationSummary] תקציר סופי:', JSON.stringify(summary, null, 2));
            return summary;
        } else {
            console.error('[generateConversationSummary] לא נמצא JSON תקין בתשובת המודל:', content);
            throw new Error("לא נמצא JSON תקין בתשובת המודל");
        }
    } catch (err) {
        console.error('[generateConversationSummary] שגיאה ביצירת תקציר:', err.message);
        // fallback בסיסי
        const fallbackSummary = {
            title: 'שיחה ללא כותרת',
            mainTopic: '',
            mainTopics: [],
            mainEmotions: [],
            dominantEmotion: null,
            collectedInfo: '',
            advice: null,
            keyInsights: [],
            currentStep: currentStep,
            messageCount: messages.length,
            startedAt: startedAt ? new Date(startedAt).toISOString() : null,
            lastMessageAt: lastMessageAt ? new Date(lastMessageAt).toISOString() : null,
            currentIssue: {
                primaryProblem: "",
                problemDuration: null,
                severity: null,
                triggers: [],
                copingStrategies: [],
                previousTreatments: [],
                goals: [],
                sessionBackground: ""
            }
        };

        console.log('[generateConversationSummary] משתמש ב-fallback:', JSON.stringify(fallbackSummary, null, 2));
        return fallbackSummary;
    }
}

export default {
    generateConversationSummary
};

// empathyAgent.js: יש להוסיף לוג לפני ניתוב לסוכן
// (הקוד בפועל נמצא ב-empathyAgent.js, אך כאן דוגמה עקרונית)
// console.log(`[AGENT] שלב שיחה: ${conversationStep} (userId: ${userId})`);
