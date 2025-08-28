/**
 * contextAwareAgent.js
 * מודול לזיהוי שלב השיחה הטיפולית עם AI חכם
 * מחזיר את הסוכן המתאים: 'listener', 'investigator', 'advisor'
 * משתמש ב-AI לניתוח חכם של כל הנתונים הזמינים
 */

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({
    temperature: 0.3, // נמוך יותר להחלטות עקביות
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * זיהוי שלב השיחה עם AI חכם - מנתח את כל הקונטקסט הזמין
 * @param {Object} message - אובייקט הודעה
 * @param {Object} emotionAnalysis - תוצאת ניתוח רגשי מתקדם
 * @param {string} [currentStep] - השלב הנוכחי
 * @param {Object} [context] - קונטקסט מלא של השיחה
 * @returns {'listener'|'investigator'|'advisor'}
 * 
 * עקרונות ההחלטה:
 * 1. LISTENER - עד שהסיבה לפנייה זוהתה בבירור ובשלמות
 * 2. INVESTIGATOR - עד שנאספו מספיק נתוני רקע להבנת הבעיה
 * 3. ADVISOR - רק כשיש הבנה מלאה של הבעיה והרקע
 */
async function getConversationStep(message, emotionAnalysis, currentStep = null, context = {}) {
    // הגנה על קלטים
    if (!message || !emotionAnalysis) return 'listener';

    const {
        personalContext,
        lastConversationsSummary,
        currentConversationMessages = [],
        conversation,
        professionalContext
    } = context;

    const messageContent = message.content || '';
    const messageCount = currentConversationMessages.length;

    console.log(`[AI-Decision] מנתח הודעה: "${messageContent.substring(0, 50)}..." | רגש: ${emotionAnalysis.dominant_emotion} | שלב נוכחי: ${currentStep}`);

    // === בדיקות בטיחות מיידיות ===

    // מצב חירום רגשי - תמיד Listener
    if (emotionAnalysis.urgency_level === 'קריטית' ||
        (emotionAnalysis.emotion_intensity === 'גבוהה' &&
            ['פאניקה', 'אובדנות', 'הרסנות'].some(crisis =>
                emotionAnalysis.dominant_emotion?.includes(crisis)))) {
        console.log('[AI-Decision] מצב חירום רגשי - חזרה ל-Listener');
        return 'listener';
    }

    // === החלטת AI חכמה ===
    try {
        const aiDecision = await analyzeConversationStageWithAI(
            message,
            emotionAnalysis,
            currentStep,
            context
        );

        console.log(`[AI-Decision] החלטת AI: ${aiDecision.decision} | סיבה: ${aiDecision.reasoning}`);
        return aiDecision.decision;

    } catch (error) {
        console.error('[AI-Decision] שגיאה בהחלטת AI:', error.message);

        // fallback פשוט במקרה של שגיאה
        if (messageCount <= 2) return 'listener';
        if (currentStep === 'listener') return 'investigator';
        if (currentStep === 'investigator') return 'advisor';
        return 'listener';
    }
}

/**
 * פונקציה שמשתמשת ב-AI לניתוח חכם של שלב השיחה
 */
async function analyzeConversationStageWithAI(message, emotionAnalysis, currentStep, context) {
    const {
        personalContext,
        lastConversationsSummary,
        currentConversationMessages,
        conversation,
        professionalContext
    } = context;

    // הכנת תקציר השיחה הנוכחית
    const currentConversationSummary = currentConversationMessages
        ?.map(msg => `${msg.type === 'user' ? 'משתמש' : 'סוכן'}: ${msg.content}`)
        .join('\n') || 'אין הודעות קודמות';

    // הכנת פרופיל המשתמש
    const userProfile = personalContext?.profile ?
        `רגשות דומיננטיים: ${personalContext.profile.dominantEmotions?.join(', ') || 'לא זוהו'}
נושאים כרוניים: ${personalContext.profile.chronicTopics?.join(', ') || 'לא זוהו'}
סה"כ שיחות: ${personalContext.profile.totalConversations || 0}
התקדמות טיפולית: ${personalContext.profile.therapeuticProgress || 'לא זוהתה'}`
        : 'אין מידע פרופיל';

    const prompt = `אתה מומחה פסיכולוגי שמחליט איזה סוכן טיפולי צריך להמשיך את השיחה.

🎯 תפקידי הסוכנים - הבן בדיוק מה כל אחד עושה:

📍 LISTENER (מאזין אמפתי):
- תפקיד: הקשבה אקטיבית למשתמש, שיקוף רגש, עידוד שיתוף
- מתי: אם התקבל מידע רלוונטי על הסיבה לפניית המשתמש ובכל אופן לא יותר משלוש פעמים שיש בהן תשובות ממשיות מהמשתמש על רגשותיו או תחושתיו
- לא עושה: לא שואל שאלות חודרניות, לא מציע פתרונות, לא מנתח
- דוגמאות למצבים: רגשות חזקים, תחילת שיחה, בלבול רגשי, צורך בתמיכה

📍 INVESTIGATOR (חוקר עדין):
- תפקיד: שאלות פתוחות להעמקה, איסוף נתוני רקע, הבנת הקשר
- מתי: כשהבעיה זוהתה אבל חסרים נתוני רקע מספיקים
- איך לזהות מידע רקע מספיק: 
  * זמן (מתי התחיל, כמה זמן נמשך)
  * הקשר (איפה קורה - עבודה/בית, עם מי, באיזה מצבים)
  * תדירות (כל יום/לפעמים/בזמנים מסוימים)
  * גורמים מעורבים (מה גורם להחרפה/שיפור)
  * השפעה (איך זה משפיע על החיים)
- לא עושה: לא מציע פתרונות, לא מסכם, רק חוקר ומבין
- דוגמאות לשאלות: "מתי זה התחיל?", "באיזה מצבים זה מתחזק?", "איך זה משפיע עליך?"

📍 ADVISOR (יועץ מקצועי):
- תפקיד: ייעוץ, המלצות מקצועיות, הכוונה לפעולה
- מתי: רק כשיש הבנה מלאה של הבעיה והרקע
- מה נחשב הבנה מלאה:
  * הבעיה זוהתה בבירור (למה המשתמש פנה לעזרה)
  * יש מידע על זמן, הקשר, תדירות, גורמים
  * המשתמש מוכן לקבל עצות (לא רק לפרוק רגשות)
- מה הוא עושה: נותן עצות מעשיות, מציע דרכי התמודדות, מסכם תובנות
- דוגמאות: טכניקות הרגעה, שינויי התנהגות, המלצות לטיפול

🎯 כללי החלטה חשובים:
1. LISTENER - כל עוד הסיבה לפנייה לא זוהתה בבירור ובשלמות
2. INVESTIGATOR - כל עוד חסרים נתוני רקע מספיקים להבנת הבעיה  
3. ADVISOR - רק כשיש הבנה מלאה של הבעיה והרקע

📊 נתוני השיחה:
הודעה נוכחית: "${message.content}"

ניתוח רגשי:
- רגש עיקרי: ${emotionAnalysis.dominant_emotion}
- עוצמה: ${emotionAnalysis.emotion_intensity}
- כוונה: ${emotionAnalysis.intent || 'לא זוהתה'}
- נושאים: ${emotionAnalysis.topics?.join(', ') || 'לא זוהו'}
- דחיפות: ${emotionAnalysis.urgency_level || 'לא זוהתה'}
- ביטחון: ${emotionAnalysis.confidence || 'לא זוהה'}

שלב נוכחי: ${currentStep || 'אין'}
מספר הודעות בשיחה: ${currentConversationMessages?.length || 0}

השיחה הנוכחית:
${currentConversationSummary}

פרופיל המשתמש:
${userProfile}

שיחות קודמות:
${lastConversationsSummary || 'אין שיחות קודמות'}

ידע מקצועי רלוונטי:
${professionalContext || 'לא זוהה'}


החזר תשובה במבנה JSON:
{
  "decision": "listener|investigator|advisor", 
  "reasoning": "הסבר מפורט למה בחרת בסוכן הזה בהתבסס על התפקידים שלעיל",
  "problem_identified": "true|false - האם הבעיה זוהתה בבירור",
  "background_sufficient": "true|false - האם יש מספיק רקע (זמן+הקשר+תדירות+גורמים+השפעה)",
  "confidence": "0.0-1.0 - רמת הביטחון בהחלטה"
}`;

    const response = await llm.call([new HumanMessage(prompt)]);
    const content = response.content || response.text || "";

    // חילוץ JSON מהתשובה
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        try {
            const result = JSON.parse(jsonMatch[0]);

            // ולידציה של התשובה
            if (!['listener', 'investigator', 'advisor'].includes(result.decision)) {
                throw new Error('החלטה לא תקינה');
            }

            return {
                decision: result.decision,
                reasoning: result.reasoning || 'לא ניתן הסבר',
                problemIdentified: result.problem_identified === 'true',
                backgroundSufficient: result.background_sufficient === 'true',
                confidence: parseFloat(result.confidence) || 0.5
            };

        } catch (parseError) {
            console.error('[AI-Decision] שגיאה בפענוח JSON:', parseError.message);
            throw new Error('תשובת AI לא תקינה');
        }
    } else {
        console.error('[AI-Decision] לא נמצא JSON בתשובת AI:', content);
        throw new Error('תשובת AI ללא JSON');
    }
}

// ייצוא הפונקציה הראשית
export { getConversationStep };
