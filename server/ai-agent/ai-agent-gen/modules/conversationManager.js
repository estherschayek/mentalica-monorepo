// conversationManager.js
// ניהול שלבי שיחה טיפולית והעברת קונטקסט בין סוכנים


const distressKeywords = ['חרדה', 'בדידות', 'לחץ', 'עצב', 'פחד', 'דיכאון', 'עייפות', 'כעס', 'תסכול', 'ייאוש'];

// זיהוי מעבר לסוכן החוקר על בסיס ניתוח רגש (emotionAnalysis)
function shouldMoveToInvestigator(emotionAnalysis) {
    if (!emotionAnalysis || typeof emotionAnalysis !== 'object') return false;
    // רשימת רגשות נפוצים למצוקה, אך כל רגש בעוצמה גבוהה/דחיפות גבוהה ייחשב כ"חזק"
    const strongEmotions = [
        'חרד', 'עצב', 'כועס', 'בודד', 'יאוש',
        'חוסר ערך', 'אשמה', 'בושה', 'פחד', 'דיכאון', 'תסכול', 'ייאוש', 'אובדן', 'בלבול', 'כאב', 'לחץ', 'דיכדוך', 'פגיעות', 'עלבון', 'השפלה'
    ];
    const clearTopics = ['עבודה', 'משפחה', 'בריאות', 'מערכות יחסים', 'אובדן', 'טראומה'];
    const isStrongEmotion = (
        strongEmotions.includes(emotionAnalysis.dominant_emotion) ||
        (emotionAnalysis.emotion_intensity === 'גבוהה' || emotionAnalysis.urgency_level === 'גבוהה' || emotionAnalysis.urgency_level === 'קריטית')
    );
    const hasClearTopic = Array.isArray(emotionAnalysis.topics) && emotionAnalysis.topics.some(topic => clearTopics.includes(topic));
    return isStrongEmotion || hasClearTopic;
}

function detectDistress(message) {
    const hasKeyword = distressKeywords.some(word => message.includes(word));
    const isLongEnough = message.split(' ').length > 15;
    // אפשר להוסיף כאן ניתוח תחושה/אירוע עם NLP
    return hasKeyword && isLongEnough;
}

function checkBackgroundStage(answers) {
    // answers: [{type, content, isRepeat}]
    const factualAnswers = answers.filter(ans => ans.type === 'fact');
    const isEnough = factualAnswers.length >= 2;
    const isRepeating = answers.slice(-2).every(ans => ans.isRepeat);
    return isEnough && isRepeating;
}

function detectPatternStage(answers) {
    // בדיקת תיאור תגובה אופיינית וחזרתיות
    const hasTypicalResponse = answers.some(ans => ans.type === 'pattern');
    const hasRepetition = answers.some(ans => ans.content.includes('כל פעם') || ans.content.includes('חוזר'));
    return hasTypicalResponse && hasRepetition;
}

function detectReadinessStage(message) {
    // בדיקת מוכנות להתמודדות
    return message.includes('אני רוצה להבין') || message.includes('אני מוכן לנסות');
}

// getNextStage תומכת בזיהוי רגש מתקדם (emotionAnalysis)
// אם קיים emotionAnalysis, תשתמש ב-shouldMoveToInvestigator, אחרת fallback ל-detectDistress
function getNextStage(currentStage, message, history, emotionAnalysis = null) {
    switch (currentStage) {
        case 1:
            if (emotionAnalysis) {
                return shouldMoveToInvestigator(emotionAnalysis) ? 2 : 1;
            } else {
                return detectDistress(message) ? 2 : 1;
            }
        case 2:
            return checkBackgroundStage(history) ? 3 : 2;
        case 3:
            return detectPatternStage(history) ? 4 : 3;
        case 4:
            return detectReadinessStage(message) ? 1 : 4;
        default:
            return 1;
    }
}

function summarizeStage(stage, history) {
    // מחזיר תמצית של השלב האחרון
    switch (stage) {
        case 1:
            return 'נושא השיחה: ' + (history[history.length - 1]?.content || 'לא זוהה');
        case 2:
            return 'רקע: ' + history.filter(h => h.type === 'fact').map(h => h.content).join(', ');
        case 3:
            return 'דפוס תגובה: ' + history.filter(h => h.type === 'pattern').map(h => h.content).join(', ');
        case 4:
            return 'מוכנות: ' + (history[history.length - 1]?.content || 'לא זוהה');
        default:
            return '';
    }
}


import { ChatOpenAI } from "@langchain/openai";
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
        // תיקון: השתמש ב-HumanMessage במקום אובייקט רגיל
        const { HumanMessage } = await import("@langchain/core/messages");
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
    getNextStage,
    summarizeStage,
    detectDistress,
    checkBackgroundStage,
    detectPatternStage,
    detectReadinessStage,
    shouldMoveToInvestigator,
    generateConversationSummary
};

// empathyAgent.js: יש להוסיף לוג לפני ניתוב לסוכן
// (הקוד בפועל נמצא ב-empathyAgent.js, אך כאן דוגמה עקרונית)
// console.log(`[AGENT] שלב שיחה: ${conversationStep} (userId: ${userId})`);
