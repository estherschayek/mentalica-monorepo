/**
 * contextAwareAgent.js
 * מודול לזיהוי שלב השיחה הטיפולית עם AI חכם ומתקדם
 * מחזיר את הסוכן המתאים: 'listener', 'investigator', 'advisor'
 * משתמש ב-AI לניתוח חכם של כל הנתונים הזמינים
 * 
 * 🆕 שיפורים חדשים:
 * - ניתוח קריטריונים מתקדם למעבר מ-Listener ל-Investigator
 * - 5 קריטריונים למעבר: שיתוף רגשי, תיאור אירוע, פתיחות, מוכנות להכוונה, מיצוי שיתוף
 * - מעבר אוטומטי כאשר מתקיימים לפחות 3/5 קריטריונים
 * - מניעת מעברים מוקדמים מדי או לא מתאימים
 */

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
// ייבוא המודל לשמירת החלטות הסוכן - ייטען באופן דינמי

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
        console.log(`[AI-Decision] ניתוח מתקדם: קריטריונים ${aiDecision.criteriaCount}/5 | רקע מספיק: ${aiDecision.backgroundSufficient} | מוכן למעבר: ${aiDecision.transitionReady}`);

        // הצגת פירוט הקריטריונים שה-AI זיהה
        if (aiDecision.criteriaAnalysis) {
            const criteria = aiDecision.criteriaAnalysis;
            console.log(`[AI-Decision] קריטריונים למעבר:`);
            console.log(`  - שיתוף רגשי: ${criteria.emotional_disclosure === 'true' ? '✅' : '❌'}`);
            console.log(`  - תיאור אירוע: ${criteria.event_or_context === 'true' ? '✅' : '❌'}`);
            console.log(`  - פתיחות ואמון: ${criteria.openness_score === 'true' ? '✅' : '❌'}`);
            console.log(`  - מוכנות להכוונה: ${criteria.readiness_for_guidance === 'true' ? '✅' : '❌'}`);
            console.log(`  - מיצוי שיתוף: ${criteria.silence_or_exhaustion === 'true' ? '✅' : '❌'}`);
        }

        // הצגת ניתוח הרקע
        if (aiDecision.backgroundAnalysis) {
            const background = aiDecision.backgroundAnalysis;
            console.log(`[AI-Decision] ניתוח רקע:`);
            console.log(`  - זמן: ${background.time_info === 'true' ? '✅' : '❌'} | הקשר: ${background.context_info === 'true' ? '✅' : '❌'} | תדירות: ${background.frequency_info === 'true' ? '✅' : '❌'}`);
            console.log(`  - גורמים: ${background.triggers_info === 'true' ? '✅' : '❌'} | השפעה: ${background.impact_info === 'true' ? '✅' : '❌'}`);
        }

        // הצגת מצבים מיוחדים
        if (aiDecision.explicitHelpRequest) {
            console.log(`[AI-Decision] 🔥 המשתמש מבקש עזרה במפורש`);
        }
        if (aiDecision.newEmotionalIssues) {
            console.log(`[AI-Decision] ⚠️ עלו נושאים רגשיים חדשים וחזקים`);
        }
        if (aiDecision.confusionOrResistance) {
            console.log(`[AI-Decision] ⚠️ יש בלבול או התנגדות לפעולה`);
        }

        // שמירת ההחלטה במסד הנתונים
        const decisionData = {
            decision: aiDecision.decision,
            reasoning: aiDecision.reasoning,
            criteriaAnalysis: aiDecision.criteriaAnalysis,
            backgroundAnalysis: aiDecision.backgroundAnalysis,
            criteriaCount: aiDecision.criteriaCount,
            explicitHelpRequest: aiDecision.explicitHelpRequest,
            newEmotionalIssues: aiDecision.newEmotionalIssues,
            confusionOrResistance: aiDecision.confusionOrResistance,
            backgroundSufficient: aiDecision.backgroundSufficient,
            transitionReady: aiDecision.transitionReady,
            confidence: aiDecision.confidence,
            startTime: Date.now()
        };

        // שמירה אסינכרונית - לא מחכים לתוצאה
        saveAgentDecision(decisionData, message, emotionAnalysis, currentStep, context);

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
 * עם לוגיקת מעבר מתקדמת בין הסוכנים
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

    // יצירת הפרומפט ל-AI
    // - חזרה ל-INVESTIGATOR: אם במהלך ADVISOR המשתמש מבולבל או מתנגד לפעולה (צריך הבהרה נוספת)

    const prompt = `אתה מומחה פסיכולוגי שמחליט איזה סוכן טיפולי צריך להמשיך את השיחה.

🎯 תפקידי הסוכנים:

📍 מקשיב (מאזין אמפתי):
- תפקיד: הקשבה אקטיבית למשתמש, שיקוף רגש, עידוד שיתוף
- לא עושה: לא שואל שאלות חודרניות, לא מציע פתרונות, לא מנתח
- דוגמאות למצבים: רגשות חזקים, תחילת שיחה, בלבול רגשי, צורך בתמיכה

📍 חוקר (חוקר עדין):
- תפקיד: שאלות פתוחות להעמקה, איסוף נתוני רקע, הבנת הקשר
-: כשיש בסיס רגשי/סיפור וצריך להעמיק את ההבנה
- לא עושה: לא מציע פתרונות, לא מסכם, רק חוקר ומבין

📍 יועץ (יועץ מקצועי):
- תפקיד: ייעוץ, המלצות מקצועיות, הכוונה לפעולה
- מה הוא עושה: נותן עצות מעשיות, מציע דרכי התמודדות, מסכם תובנות
- נותן למטופל כח והבנה כי הבחירה והשליטה על מצבו בידו


🎯 כללי החלטה:
מעבר מ-מקשיב ל-חוקר:
  אם מתקיימים לפחות 3 מתוך 5 הקריטריונים הבאים :
1. שיתוף רגשי (emotional_disclosure):
   - המשתמש משתף רגש או תחושה ברורה (מילים כמו "מרגיש", "עצוב", "כועס", "מועקה")
   
2. תיאור אירוע/הקשר (event_or_context):
   - יש תיאור של מקרה, אירוע או נסיבות מסוימות (זמן, מקום, אנשים)
   
3. פתיחות ואמון (openness_score):
   - שפה שמביעה פתיחות, אמון או הערכה לשיחה ("תודה", "עוזר", "טוב לדבר")
   
4. מוכנות להכוונה (readiness_for_guidance):
   - שאלות מרומזות לעזרה או בקשה למשמעות ("מה לעשות", "איך", "למה", "נורמלי")
   
5. מיצוי שיתוף (silence_or_exhaustion):
   - תחושת מיצוי בשיתוף או הפסקה טבעית ("זה הכל", "לא יודע מה עוד", הודעות קצרות)

מעבר מ-חוקר ל-יועץ:
רק כאשר אחד משני התנאים הבאים מתקיים:
    1. נאסף מידע רקע מספיק (רגשי ועובדתי) :
     מענה מספק על לפחות 4 מתוך 5 נתוני רקע עובדתיים:
     "background_analysis": {
    "time_info": " - יש מידע על זמן (מתי התחיל, כמה זמן)",
    "context_info": " - יש מידע על הקשר (איפה, עם מי)",
    "frequency_info": " - יש מידע על תדירות",
    "triggers_info": " - יש מידע על גורמים",
    "impact_info": " - יש מידע על השפעה"
  },
  ובנוסף נאסף מידע רגשי על לפחות 2 מתוך 3 נושאים רגשיים מרכזיים:
        - רגשות עיקריים (מה מרגיש, עוצמת הרגש)
        - כוונות (מה רוצה להשיג, לשנות, לקבל)
        - נושאים מרכזיים (מה חשוב לו, מה מטריד אותו)

    2.  בקשה מפורשת לעזרה כללית מהמשתמש, לאו דווקא לפעולה ספציפית
    (לדוג': "מה אני אמור לעשות?", "איך אני מתמודד עם זה?", "אני לא יודע מה לעשות")
    אם השאלה עולה בהקשר להודעת הסוכן הקודמת והיא בקשת עזרה ספציפית - יש להישאר בחוקר עד לקבלת מענה מספק

    אם לא התמלאו התנאים הקודמים להשאר ב INVESTIGATOR!

    להשאיר בסוכן היועץ כל עוד המשתמש מראה מוכנות להכוונה
    (פתיחות, שאלות, קבלת עצות, התקדמות בשיחה)

⚠️ תנאים לחזרה לשלבים קודמים:

 אף פעם לא להעביר חזרה מיועץ למקשיב.
  רק אם המשתמש מבקש במפורש לדבר על נושא אחר או להפסיק את השיחה

מעבר מ-יועץ למקשיב באחד משני התנאים הבאים:
1. המשתמש קיבל את ההכוונה אבל נראה לא מוכן להמשיך - יש בלבול, התנגדות, צורך בתמיכה רגשית
2. המשתמש כבר קיבל מענה מספק מהיועץ - התקיימו כל שלושת התנאים הבאים:
    1. גיבוש הבנה עצמית אחת 
    2. הצעת פתרון אחד 
    3. הצעת צעד מעשי אחד קטן
והמשתמש מעלה נושא חדש אחר וחזק שלא קשור ישירות לבעיה המרכזית של השיחה ונדרשת הקשבה ותמיכה רגשית 

 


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


מהלך ההודעות בשיחה זו:
${currentConversationMessages?.map((msg, index) => {
        if (msg.type === 'agent' && msg.metadata?.step) {
            const stepName = msg.metadata.step === 'listener' ? 'מקשיב' :
                msg.metadata.step === 'investigator' ? 'חוקר' :
                    msg.metadata.step === 'advisor' ? 'יועץ' : msg.metadata.step;
            return `${index + 1}. ${stepName} -> "${msg.content}"`;
        }
        return null;
    }).filter(Boolean).join('\n') || 'אין הודעות קודמות'}

פרופיל המשתמש:
${userProfile}

שיחות קודמות:
${lastConversationsSummary || 'אין שיחות קודמות'}

ידע מקצועי רלוונטי:
${professionalContext || 'לא זוהה'}


החזר תשובה במבנה JSON:
{
  "decision": "listener|investigator|advisor", 
  "reasoning": "הסבר מפורט למה בחרת בסוכן הזה - התייחס לקריטריונים הרלוונטיים",
  "criteria_analysis": {
    "emotional_disclosure": "true|false - האם המשתמש משתף רגש ברור",
    "event_or_context": "true|false - האם יש תיאור אירוע או הקשר",
    "openness_score": "true|false - האם המשתמש מביע פתיחות ואמון", 
    "readiness_for_guidance": "true|false - האם המשתמש מוכן להכוונה",
    "silence_or_exhaustion": "true|false - האם יש מיצוי בשיתוף"
  },
  "background_analysis": {
    "time_info": "true|false - יש מידע על זמן (מתי התחיל, כמה זמן)",
    "context_info": "true|false - יש מידע על הקשר (איפה, עם מי)",
    "frequency_info": "true|false - יש מידע על תדירות",
    "triggers_info": "true|false - יש מידע על גורמים",
    "impact_info": "true|false - יש מידע על השפעה"
  },
  "explicit_help_request": "true|false - האם המשתמש שואל במפורש מה לעשות",
  "new_emotional_issues": "true|false - האם עלו נושאים רגשיים חדשים וחזקים",
  "confusion_or_resistance": "true|false - האם יש בלבול או התנגדות לפעולה",
  "criteria_count": "מספר הקריטריונים שהתקיימו מתוך 5",
  "background_sufficient": "true|false - האם יש מספיק רקע (לפחות 4/5 נתוני רקע)",
  "transition_ready": "true|false - האם מתקיימים תנאים למעבר לשלב הבא",
  "confidence": "0.0-1.0 - רמת הביטחון בהחלטה"
}`;
    // console.log('[contextAwareAgent] Prompt שנשלח ל-AI:', prompt);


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
                criteriaAnalysis: result.criteria_analysis || {},
                backgroundAnalysis: result.background_analysis || {},
                criteriaCount: result.criteria_count || 0,
                explicitHelpRequest: result.explicit_help_request === 'true',
                newEmotionalIssues: result.new_emotional_issues === 'true',
                confusionOrResistance: result.confusion_or_resistance === 'true',
                backgroundSufficient: result.background_sufficient === 'true',
                transitionReady: result.transition_ready === 'true',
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

/**
 * פונקציית עזר לשמירת החלטת הסוכן במסד הנתונים
 * @param {Object} decisionData - נתוני ההחלטה לשמירה
 * @param {Object} message - ההודעה המקורית
 * @param {Object} emotionAnalysis - ניתוח הרגש
 * @param {string} currentStep - השלב הקודם
 * @param {Object} context - קונטקסט השיחה
 */
async function saveAgentDecision(decisionData, message, emotionAnalysis, currentStep, context) {
    try {
        // וידוי חיבור למונגו
        const { ensureMongooseConnection } = await import('./mongooseConnect.js');
        const connected = await ensureMongooseConnection();

        if (!connected) {
            console.log('[DB-Decision] מונגו לא זמין - מדלג על שמירת החלטה');
            return null;
        }

        // טעינה דינמית של המודל
        const { default: AgentDecision } = await import('../models/AgentDecision.js');

        const { currentConversationMessages = [], conversation } = context;

        // חישוב מעבר שלב
        let stepTransition = 'stay';
        if (currentStep && currentStep !== decisionData.decision) {
            const steps = ['listener', 'investigator', 'advisor'];
            const currentIndex = steps.indexOf(currentStep);
            const newIndex = steps.indexOf(decisionData.decision);
            stepTransition = newIndex > currentIndex ? 'forward' : 'backward';
        }

        // לוגים לזיהוי מזהה שיחה
        console.log('[DB-Decision] conversation?.id:', conversation?.id);
        console.log('[DB-Decision] context.conversationId:', context.conversationId);
        console.log('[DB-Decision] מזהה שישמר:', conversation?.id || context.conversationId || `temp_${Date.now()}`);

        const agentDecision = new AgentDecision({
            // זיהוי השיחה
            conversationId: conversation?.id || context.conversationId || `temp_${Date.now()}`,
            userId: conversation?.userId || context.userId,
            // חישוב messageIndex לפי הודעות משתמש בלבד
            messageIndex: currentConversationMessages.filter(msg => msg.type === 'user').length - 1,

            // תוכן ההודעה
            messageContent: message.content || '',
            messageLength: (message.content || '').length,

            // ההחלטה
            decision: decisionData.decision,
            previousStep: currentStep,
            stepTransition: stepTransition,

            // נימוקי ההחלטה
            reasoning: decisionData.reasoning,
            confidence: decisionData.confidence,

            // ניתוח קריטריונים
            criteriaAnalysis: {
                emotionalDisclosure: decisionData.criteriaAnalysis?.emotional_disclosure === 'true',
                eventOrContext: decisionData.criteriaAnalysis?.event_or_context === 'true',
                opennessScore: decisionData.criteriaAnalysis?.openness_score === 'true',
                readinessForGuidance: decisionData.criteriaAnalysis?.readiness_for_guidance === 'true',
                silenceOrExhaustion: decisionData.criteriaAnalysis?.silence_or_exhaustion === 'true'
            },
            criteriaCount: decisionData.criteriaCount,

            // ניתוח רקע
            backgroundAnalysis: {
                timeInfo: decisionData.backgroundAnalysis?.time_info === 'true',
                contextInfo: decisionData.backgroundAnalysis?.context_info === 'true',
                frequencyInfo: decisionData.backgroundAnalysis?.frequency_info === 'true',
                triggersInfo: decisionData.backgroundAnalysis?.triggers_info === 'true',
                impactInfo: decisionData.backgroundAnalysis?.impact_info === 'true'
            },
            backgroundSufficient: decisionData.backgroundSufficient,

            // מצבים מיוחדים
            explicitHelpRequest: decisionData.explicitHelpRequest,
            newEmotionalIssues: decisionData.newEmotionalIssues,
            confusionOrResistance: decisionData.confusionOrResistance,
            transitionReady: decisionData.transitionReady,

            // ניתוח רגשי
            emotionAnalysis: {
                dominantEmotion: emotionAnalysis.dominant_emotion,
                emotionIntensity: emotionAnalysis.emotion_intensity,
                intent: emotionAnalysis.intent,
                topics: emotionAnalysis.topics || [],
                urgencyLevel: emotionAnalysis.urgency_level,
                emotionConfidence: emotionAnalysis.confidence
            },

            // מטאדטה של קונטקסט
            conversationContext: {
                messageCount: currentConversationMessages.length,
                hasPersonalContext: !!context.personalContext,
                hasPreviousConversations: !!context.lastConversationsSummary,
                hasProfessionalContext: !!context.professionalContext
            },

            processingTimeMs: Date.now() - (decisionData.startTime || Date.now())
        });

        await agentDecision.save();
        console.log(`[DB-Decision] החלטה נשמרה: ${decisionData.decision} | ID: ${agentDecision._id}`);

        return agentDecision._id;

    } catch (error) {
        console.error('[DB-Decision] שגיאה בשמירת החלטה:', error.message);
        // לא נזרוק שגיאה כדי לא להפריע לזרימת השיחה
        return null;
    }
}

// ייצוא הפונקציה הראשית
export { getConversationStep };
