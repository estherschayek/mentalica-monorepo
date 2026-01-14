// backend/modules/empathyAgent.js
// ========================================
// 🤖 Mentalica AI - Advanced Empathy Agent
// ========================================
// 
// 🔧 מאפיינים עיקריים:
// • Context-aware AI intelligent agent for Chatbot
// • זיכרון הקשר מתמשך עם MongoDB
// • אלגוריתם פתיחה הקשרית חכם ומחמיר יותר
// • מנגנון הזכרת הקשר במהלך שיחה (לא רק בפתיחה)
// • ניתוח רגש מתקדם עם GPT-4o + Advanced Local Analysis + Basic fallback
// • ספריות NLP מתקדמות: Sentiment, Natural, Compromise
// • אינטגרציה עם Weaviate לידע מקצועי
// • שמירת מצב אוטומטית - עמיד בפני סגירת דפדפן
// • ניהול היסטוריית שיחות מתקדם
// 
// 💾 אבטחת נתונים:
// ✅ כל הנתונים נשמרים ב-MongoDB בזמן אמת
// ✅ אין תלות במשתנים גלובליים
// ✅ השחזור מהיסטוריה שומר את כל ההקשר
// ✅ שמירה אוטומטית אחרי כל הודעה
//
// 🧠 אלגוריתם הקשר משופר:
// ✅ דורש דמיון ספציפי (לא רק נושאים רחבים)
// ✅ מתעלם מברכות כלליות וקצרות
// ✅ לא מזכיר הקשר מאותו יום (מיותר)
// ✅ הזכרת הקשר טבעית במהלך שיחה כשרלוונטי
// ✅ ניסוח טבעי יותר ("זה מזכיר לי..." במקום "אני זוכר...")
//
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { connectMongo } from './summaryStore.js';
import {
    createNewConversation,
    addMessageToConversation,
    getConversation,
    getUserConversations,
    updateConversationSummary,
    completeConversation,
    getUserProfile,
    updateUserProfile,
    addConversationToHistory,
    generateUserInsights
} from './conversationStore.js';
import { generateConversationSummary } from './conversationManager.js';
import {
    emotionAwareSearch,
    generateKnowledgeSummary
} from './emotionAwareSearch.js';
import { performAdvancedEmotionAnalysis } from './advancedEmotionAnalyzer.js';
import PromptLog from '../models/PromptLog.js';
// משתני הסביבה נטענים כבר ב-index.js

const llm = new ChatOpenAI({
    temperature: 0.7,
    modelName: "gpt-4o", // המודל הכי מתקדם של OpenAI
    apiKey: process.env.OPENAI_API_KEY
});

// הסרנו משתנים גלובליים - הכל נשמר במסד הנתונים לשמירה מלאה של המצב

// ========== NEW: אלגוריתם חכם להתחלת שיחות לא בשמוש כרגע UNSET==========

/**
 * קובע האם להתחיל שיחה חדשה עם הקשר מהעבר - אלגוריתם משופר
 */
async function shouldStartWithPreviousContext(userId, userMessage) {
    try {
        const profile = await getUserProfile(userId);
        const lastConversations = await getUserConversations(userId, 3);

        // אם אין היסטוריה, לא מתחילים עם הקשר
        if (!lastConversations || lastConversations.length === 0) {
            return { shouldUse: false, reason: 'אין היסטוריה קודמת' };
        }

        const lastConversation = lastConversations[0];
        const daysSinceLastChat = (Date.now() - new Date(lastConversation.lastAccessedAt)) / (1000 * 60 * 60 * 24);

        // כללי החלטה מחמירים יותר:

        // 1. אם עבר פחות מיום - לא צריך להזכיר (ברור שזה המשך)
        if (daysSinceLastChat < 1) {
            return {
                shouldUse: false,
                reason: 'שיחה מאותו יום - לא צריך להזכיר הקשר',
                daysSince: Math.floor(daysSinceLastChat)
            };
        }

        // 2. אם עברו יותר מ-7 ימים - לא מתחילים עם הקשר (אלא אם המשתמש מזכיר משהו ספציפי)
        if (daysSinceLastChat > 7) {
            const mentionsPast = /\b(בשיחה קודמת|בפעם הקודמת|כמו שדיברנו|אמרתי לך|זוכר|המשך|עדיין|כפי ש|אמרת לי|דיברנו על)\b/i.test(userMessage);
            if (!mentionsPast) {
                return {
                    shouldUse: false,
                    reason: `עברו ${Math.floor(daysSinceLastChat)} ימים מהשיחה האחרונה`,
                    daysSince: Math.floor(daysSinceLastChat)
                };
            }
        }

        // 3. אם המשתמש פותח בברכה כללית - לא מתחילים עם הקשר
        const isGeneralGreeting = /^(שלום|היי|טוב|מה נשמע|איך אתה|בוקר טוב|ערב טוב)(\s|$)/i.test(userMessage.trim());
        if (isGeneralGreeting && userMessage.length < 30) {
            return {
                shouldUse: false,
                reason: 'פתיחה כללית קצרה',
                daysSince: Math.floor(daysSinceLastChat)
            };
        }

        // 4. בדיקת דמיון מדויק יותר - דורש לפחות 2-3 אלמנטים משותפים
        const currentAnalysis = await analyzeEmotion(userMessage);
        const previousTopics = lastConversation.summary?.mainTopics || [];
        const previousKeywords = lastConversation.messages
            ?.filter(msg => msg.type === 'user')
            ?.flatMap(msg => msg.metadata?.keywords || [])
            ?.slice(0, 10) || [];

        // בדיקת דמיון מתקדמת
        const topicMatches = currentAnalysis.topics.filter(topic => previousTopics.includes(topic));
        const keywordMatches = currentAnalysis.keywords.filter(keyword =>
            previousKeywords.some(prevKeyword =>
                prevKeyword.includes(keyword) || keyword.includes(prevKeyword)
            )
        );

        // דורש לפחות 2 התאמות או התאמה אחת חזקה
        const hasStrongSimilarity = topicMatches.length >= 2 ||
            keywordMatches.length >= 3 ||
            (topicMatches.length >= 1 && keywordMatches.length >= 2);

        if (!hasStrongSimilarity) {
            // התעלמות מנושאים רחבים מדי
            const broadTopics = ['עבודה', 'משפחה', 'בריאות', 'מערכות יחסים'];
            const specificMatches = topicMatches.filter(topic => !broadTopics.includes(topic));

            if (specificMatches.length === 0) {
                return {
                    shouldUse: false,
                    reason: 'אין דמיון ספציפי מספיק לשיחה הקודמת',
                    daysSince: Math.floor(daysSinceLastChat),
                    previousTopics,
                    currentTopics: currentAnalysis.topics,
                    topicMatches,
                    keywordMatches
                };
            }
        }

        // 5. אם השיחה הקודמת הסתיימה ב"חדות" (כעס, מצוקה) - זהירות
        if (lastConversation.summary?.dominantEmotion &&
            ['כועס', 'מתוסכל', 'יאוש', 'כעס'].includes(lastConversation.summary.dominantEmotion)) {

            if (currentAnalysis.dominant_emotion !== lastConversation.summary.dominantEmotion) {
                return {
                    shouldUse: 'gentle', // רמז עדין ללא פירוט
                    reason: 'שיחה קודמת הסתיימה ברגש קשה',
                    daysSince: Math.floor(daysSinceLastChat)
                };
            }
        }

        // 6. בדיקה אם השיחה הנוכחית כבר ארוכה (למקרים עתידיים)
        // זה ימנע הזכרת הקשר באמצע שיחה מתפתחת

        // אישור שימוש בהקשר רק אם עברו כל הבדיקות המחמירות
        return {
            shouldUse: true,
            reason: 'דמיון ספציפי ומשמעותי נמצא',
            daysSince: Math.floor(daysSinceLastChat),
            lastTopic: lastConversation.summary?.mainTopics?.[0],
            similarity: {
                topicMatches,
                keywordMatches,
                strength: hasStrongSimilarity ? 'חזק' : 'בינוני'
            }
        };

    } catch (error) {
        console.error('שגיאה בבדיקת הקשר קודם:', error);
        return { shouldUse: false, reason: 'שגיאה טכנית' };
    }
}
// ========== NEW: אלגוריתם חכם להתחלת שיחות לא בשמוש כרגע UNSET==========

/**
 * יוצר הקשר קודם מותאם לפי החלטת האלגוריתם - גרסה משופרת
 */
async function createContextualOpening(userId, contextDecision) {
    if (!contextDecision.shouldUse) {
        return ""; // אין הקשר קודם
    }

    try {
        const lastConversations = await getUserConversations(userId, 2);
        const lastConversation = lastConversations[0];

        if (contextDecision.shouldUse === 'gentle') {
            // רמז עדין ללא פירוט - יותר טבעי
            return `נראה לי שיש לנו היסטוריה קצרה יחד. `;
        }

        // הקשר מותאם וטבעי יותר
        const mainTopic = lastConversation.summary?.mainTopics?.[0];
        const dominantEmotion = lastConversation.summary?.dominantEmotion;
        const similarity = contextDecision.similarity;

        let contextText = "";

        // ניסוח טבעי יותר לפי זמן וחוזק הדמיון
        if (contextDecision.daysSince <= 2) {
            if (similarity?.strength === 'חזק') {
                contextText = `זה מזכיר לי את מה שהעלית לפני כמה ימים`;
            } else {
                contextText = `נראה שזה קשור למה שדיברנו עליו לפני כמה ימים`;
            }
        } else if (contextDecision.daysSince <= 5) {
            contextText = `יש לי תחושה שזה קשור למה שהזכרת השבוע`;
        } else {
            contextText = `זה מעלה זיכרון של נושא דומה שהבאת`;
        }

        // התאמה לרגש הקודם - יותר עדינה
        if (dominantEmotion && ['עצוב', 'חרד', 'מתוסכל'].includes(dominantEmotion)) {
            contextText += ` - איך זה מרגיש לך עכשיו בהשוואה?`;
        } else if (dominantEmotion && ['שמח', 'רגוע'].includes(dominantEmotion)) {
            contextText += ` - איך זה מתפתח?`;
        } else {
            contextText += ` - מה השתנה מאז?`;
        }

        return contextText + " ";

    } catch (error) {
        console.error('שגיאה ביצירת הקשר:', error);
        return "";
    }
}

// פונקציה משודרגת לקבלת הקשר אישי של המשתמש
async function getUserPersonalContext(userId, currentConversationId = null) {
    try {
        const profile = await getUserProfile(userId);
        const conversations = await getUserConversations(userId, 5); // 5 שיחות אחרונות
        const insights = await generateUserInsights(userId);

        let context = `תקציר אישי של המשתמש ${userId}:\n\n`;

        // פרטים בסיסיים
        context += `📊 סטטיסטיקות כלליות:\n`;
        context += `• סה"כ שיחות: ${profile.profile.totalConversations}\n`;
        context += `• סה"כ הודעות: ${profile.profile.totalMessages}\n`;
        context += `• פעיל לאחרונה: ${profile.profile.lastActive ? new Date(profile.profile.lastActive).toLocaleDateString('he-IL') : 'לא זמין'}\n\n`;

        // דפוסי רגש
        if (insights.emotionalPatterns.length > 0) {
            context += `🎭 דפוסי רגש עיקריים:\n`;
            insights.emotionalPatterns.slice(0, 3).forEach(pattern => {
                context += `• ${pattern.emotion} (${pattern.frequency} פעמים)\n`;
            });
            context += `\n`;
        }

        // נושאים מרכזיים
        if (insights.topicTrends.length > 0) {
            context += `💭 נושאים מרכזיים:\n`;
            insights.topicTrends.slice(0, 3).forEach(trend => {
                context += `• ${trend.topic} (${trend.frequency} פעמים)\n`;
            });
            context += `\n`;
        }

        // המלצות
        if (insights.recommendations.length > 0) {
            context += `💡 המלצות מקצועיות:\n`;
            insights.recommendations.forEach(rec => {
                context += `• ${rec}\n`;
            });
            context += `\n`;
        }

        // הערה: תקציר שיחות קודמות יועבר בנפרד בפרמטר lastConversationsSummary
        // כדי למנוע כפילויות, לא נכלול אותו כאן

        return context;
    } catch (error) {
        console.error('שגיאה בקבלת הקשר אישי:', error);
        return `משתמש ${userId} - אין מידע זמין (שגיאה: ${error.message})`;
    }
}

// פונקציה מתקדמת לניתוח רגש עם GPT-4o + Advanced Local Analysis
async function analyzeEmotion(message) {
    console.log('[analyzeEmotion] מתחיל ניתוח רגש להודעה:', message ? `"${message.substring(0, 50)}..."` : 'NULL');

    const emotionPrompt = `נתח בעומק את הרגש והנושאים בהודעה הבאה:
"${message}"

החזר JSON מדויק במבנה הבא (ללא הסברים נוספים):
{
  "dominant_emotion": "רגש_עיקרי_בעברית",
  "emotion_intensity": "נמוכה|בינונית|גבוהה",
  "topics": ["נושא1", "נושא2", "נושא3"],
  "keywords": ["מילת_מפתח1", "מילת_מפתח2"],
  "urgency_level": "נמוכה|בינונית|גבוהה|קריטית",
  "therapeutic_needs": ["צורך1", "צורך2"],
  "confidence": 0.8
}`;

    try {
        console.log("[analyzeEmotion] 🤖 מנסה ניתוח רגש עם GPT-4o...");
        const response = await llm.call([
            new HumanMessage(emotionPrompt)
        ]);

        // חילוץ JSON מהתגובה
        const content = response.content;
        console.log('[analyzeEmotion] תגובה גולמית מה-AI:', content ? content.substring(0, 200) + '...' : 'NULL');
        const jsonMatch = content.match(/\{[\s\S]*\}/);

        if (jsonMatch) {
            const analysis = JSON.parse(jsonMatch[0]);
            console.log('[analyzeEmotion] JSON שחולץ בהצלחה:', JSON.stringify(analysis, null, 2));

            // וולידציה ותיקון אם נדרש
            const gptResult = {
                dominant_emotion: analysis.dominant_emotion || "לא זוהה",
                emotion_intensity: analysis.emotion_intensity || "בינונית",
                topics: Array.isArray(analysis.topics) ? analysis.topics : [],
                keywords: Array.isArray(analysis.keywords) ? analysis.keywords : [],
                urgency_level: analysis.urgency_level || "בינונית",
                therapeutic_needs: Array.isArray(analysis.therapeutic_needs) ? analysis.therapeutic_needs : [],
                confidence: typeof analysis.confidence === 'number' ? analysis.confidence : 0.7,
                source: 'gpt-4o'
            };

            console.log('[analyzeEmotion] תוצאה סופית:', JSON.stringify(gptResult, null, 2));

            console.log(`✅ GPT-4o ניתוח הצליח: ${gptResult.dominant_emotion} (${gptResult.confidence})`);
            return gptResult;
        } else {
            throw new Error("לא נמצא JSON בתגובה");
        }
    } catch (error) {
        console.error("⚠️ GPT-4o נכשל, עובר לניתוח מקומי מתקדם:", error.message);

        // Advanced Fallback - המערכת המקומית החדשה
        try {
            const advancedResult = await performAdvancedEmotionAnalysis(message);
            console.log(`🧠 ניתוח מקומי מתקדם הצליח: ${advancedResult.dominant_emotion} (${advancedResult.confidence})`);
            advancedResult.source = 'advanced-local';
            return advancedResult;
        } catch (advancedError) {
            console.error("⚠️ גם הניתוח המקומי המתקדם נכשל, עובר ל-fallback בסיסי:", advancedError.message);

            // Basic Fallback - המערכת הישנה
            const basicResult = performAdvancedFallbackAnalysis(message);
            basicResult.source = 'basic-fallback';
            return basicResult;
        }
    }
}

// ניתוח fallback מתקדם עם זיהוי סיכונים
function performAdvancedFallbackAnalysis(message) {
    const lowerMessage = message.toLowerCase();

    // זיהוי סימני סיכון קריטיים
    const riskSignals = [
        'התאבדות', 'להתאבד', 'לגמור עם החיים', 'למות', 'לא רוצה לחיות',
        'לסיים הכל', 'אין טעם', 'חסר תקווה', 'לא שווה לחיות', 'רוצה לפגוע בעצמי'
    ];

    const highRiskEmotions = ['יאוש', 'ייאוש', 'אובדני', 'חסר תקווה לחלוטין'];

    let urgencyLevel = 'בינונית';
    let therapeuticNeeds = ['תמיכה כללית'];

    // בדיקת סיכון קריטי
    if (riskSignals.some(signal => lowerMessage.includes(signal))) {
        urgencyLevel = 'קריטית';
        therapeuticNeeds = ['הפנייה מיידית לעזרה מקצועית', 'ליווי צמוד'];
    }

    const emotionPatterns = {
        'חרד': { keywords: ['חרדה', 'דאגה', 'פחד', 'לחץ', 'מתח', 'נרגש'], intensity: 'גבוהה' },
        'עצוב': { keywords: ['עצוב', 'דכא', 'יאוש', 'רע', 'קשה', 'כואב'], intensity: 'גבוהה' },
        'יאוש': { keywords: ['יאוש', 'ייאוש', 'חסר תקווה', 'אין טעם', 'לא שווה'], intensity: 'קריטית' },
        'כועס': { keywords: ['כעס', 'עצבני', 'מתוסכל', 'זועם', 'נרגז'], intensity: 'בינונית' },
        'בודד': { keywords: ['בודד', 'לבד', 'אין לי אף אחד', 'מבודד', 'נטוש'], intensity: 'גבוהה' },
        'מבולבל': { keywords: ['בלבול', 'לא יודע', 'מבולבל', 'לא מבין'], intensity: 'בינונית' },
        'חיובי': { keywords: ['שמח', 'טוב', 'נהדר', 'מצוין', 'אושר'], intensity: 'בינונית' }
    };

    let detectedEmotion = "לא זוהה";
    let intensity = "בינונית";
    let topics = [];
    let keywords = [];

    // זיהוי רגש עם דגש על סיכונים
    for (const [emotion, pattern] of Object.entries(emotionPatterns)) {
        if (pattern.keywords.some(keyword => lowerMessage.includes(keyword))) {
            detectedEmotion = emotion;
            intensity = pattern.intensity;
            keywords = pattern.keywords.filter(kw => lowerMessage.includes(kw));

            // עדכון דחיפות לפי רגש
            if (emotion === 'יאוש' || intensity === 'קריטית') {
                urgencyLevel = 'קריטית';
                therapeuticNeeds = ['הפנייה מיידית למטפל מקצועי', 'מוקד סיוע'];
            } else if (emotion === 'עצוב' || emotion === 'בודד') {
                if (urgencyLevel !== 'קריטית') urgencyLevel = 'גבוהה';
                therapeuticNeeds = ['תמיכה מקצועית', 'ליווי רגשי'];
            }
            break;
        }
    }

    // זיהוי נושאים עם דגש על גורמי סיכון
    const topicPatterns = {
        'עבודה': ['עבודה', 'מנהל', 'קולגות', 'משרד', 'פרויקט', 'פיטורים'],
        'מערכות יחסים': ['בן זוג', 'חבר', 'משפחה', 'אמא', 'אבא', 'נפרדנו', 'גירושין'],
        'בריאות': ['רופא', 'כאב', 'מחלה', 'תרופה', 'בדיקה', 'אבחנה'],
        'כלכלה': ['כסף', 'שכר', 'חוב', 'הלוואה', 'חשבון', 'פשיטת רגל'],
        'אובדן': ['נפטר', 'מת', 'מתה', 'הלוויה', 'אבל', 'געגועים'],
        'טראומה': ['תאונה', 'פגיעה', 'אלימות', 'הטרדה', 'תקיפה']
    };

    for (const [topic, patterns] of Object.entries(topicPatterns)) {
        if (patterns.some(pattern => lowerMessage.includes(pattern))) {
            topics.push(topic);

            // נושאים שמעלים את הדחיפות
            if (['אובדן', 'טראומה'].includes(topic) && urgencyLevel === 'בינונית') {
                urgencyLevel = 'גבוהה';
                therapeuticNeeds.push('תמיכה בהתמודדות עם אובדן/טראומה');
            }
        }
    }

    return {
        dominant_emotion: detectedEmotion,
        emotion_intensity: intensity,
        topics: topics,
        keywords: keywords,
        urgency_level: urgencyLevel,
        therapeutic_needs: therapeuticNeeds,
        confidence: 0.6,
        risk_assessment: urgencyLevel === 'קריטית' ? 'סיכון גבוה' : urgencyLevel === 'גבוהה' ? 'סיכון בינוני' : 'ללא סיכון מיידי'
    };
}

// ==================== MAIN CONVERSATION FUNCTIONS ====================

/**
 * יצירת תגובה אמפתית מתקדמת
 */
// ==================== MAIN CONVERSATION FUNCTIONS ====================
/**
 * יצירת תגובה אמפתית מתקדמת
 * כעת: ניתוב לסוכן המתאים לפי שלב השיחה (Listener, Investigator, Advisor)
 * שמירה על קונטקסט, ניתוח רגשי, והערות ברורות
 */

import { createListenerResponse } from './ListenerAgent.js';
import { createInvestigatorResponse } from './InvestigatorAgent.js';
import { createAdvisorResponse } from './AdvisorAgent.js';
import { getConversationStep } from './contextAwareAgent.js';

// rawTextToSave = null הוספת 
export async function createEmpathicResponse(userId, userMessage, conversationId = null, rawTextToSave = null, extraData = {}) {
    const startTime = Date.now();
    // ולידציה קשיחה
    if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
        console.error(`[AGENT] מזהה משתמש לא תקין (EmpathyAgent):`, userId);
        throw new Error('מזהה משתמש לא תקין');
    }
    if (conversationId !== null && conversationId !== undefined && (typeof conversationId !== 'string' || conversationId.trim() === '')) {
        console.error(`[AGENT] מזהה שיחה לא תקין (EmpathyAgent):`, conversationId);
        throw new Error('מזהה שיחה לא תקין');
    }

    ///הוספת ההגדרות למניעת נפילה
    let currentConversationId = conversationId;
    const realContent = rawTextToSave || userMessage;
    try {
        // שלב 1: קביעת מצב השיחה
        let currentConversationId = conversationId;
        let conversation = null;
        let isNewConversation = false;
        if (currentConversationId) {
            conversation = await getConversation(currentConversationId);
            if (!conversation) {
                currentConversationId = null;
            }
        }
        if (!currentConversationId) {
            currentConversationId = await createNewConversation(userId);
            conversation = await getConversation(currentConversationId);
            isNewConversation = true;
        }

        // שלב 2: ניתוח רגשי
        console.log('[AGENT] מתחיל ניתוח רגשי...');
        // realContent ל userMessage שינוי 
        const emotionAnalysis = await analyzeEmotion(realContent);
        console.log('[AGENT] ניתוח רגשי הושלם:', emotionAnalysis ? `רגש: ${emotionAnalysis.dominant_emotion}, נושאים: ${emotionAnalysis.topics ? emotionAnalysis.topics.join(',') : 'ללא'}` : 'NULL');

        // שלב 3: קבלת קונטקסט אישי, תקציר שיחות קודמות, וכל השיחה הנוכחית
        console.log('[AGENT] מתחיל לבנות קונטקסט אישי...');
        const personalContext = await getUserPersonalContext(userId, currentConversationId);
        console.log('[AGENT] personalContext נבנה, אורך:', personalContext ? personalContext.length : 0);

        const knowledgeSearch = await emotionAwareSearch(
            userMessage,
            emotionAnalysis.dominant_emotion,
            emotionAnalysis.topics,
            5
        );
        const professionalContext = generateKnowledgeSummary(knowledgeSearch);

        // שלב 3.1: תקציר שיחות קודמות (לסוכן) - תקציר מלא ועשיר
        console.log('[AGENT] מתחיל לבנות תקציר שיחות קודמות...');
        const lastConversations = await getUserConversations(userId, 3);
        let lastConversationsSummary = '';

        if (lastConversations && lastConversations.length > 0) {
            lastConversationsSummary = lastConversations.map((conv, idx) => {
                const date = new Date(conv.lastAccessedAt).toLocaleDateString('he-IL');
                const summary = conv.summary;

                let convSummary = `${idx + 1}. שיחה מ-${date}:\n`;
                convSummary += `   כותרת: ${summary.title || conv.title || 'ללא כותרת'}\n`;
                convSummary += `   נושא מרכזי: ${summary.mainTopic || 'לא צוין'}\n`;
                convSummary += `   רגש דומיננטי: ${summary.dominantEmotion || 'לא זוהה'}\n`;
                convSummary += `   מספר הודעות: ${summary.messageCount || 0}\n`;

                if (summary.collectedInfo && summary.collectedInfo.trim()) {
                    convSummary += `   מידע שנאסף: ${summary.collectedInfo}\n`;
                }

                if (summary.keyInsights && summary.keyInsights.length > 0) {
                    convSummary += `   תובנות מפתח: ${summary.keyInsights.join(', ')}\n`;
                }

                if (summary.advice && summary.advice.trim()) {
                    convSummary += `   ייעוץ שניתן: ${summary.advice}\n`;
                }

                if (summary.currentIssue && summary.currentIssue.primaryProblem) {
                    convSummary += `   בעיה עיקרית: ${summary.currentIssue.primaryProblem}\n`;
                    if (summary.currentIssue.triggers && summary.currentIssue.triggers.length > 0) {
                        convSummary += `   טריגרים: ${summary.currentIssue.triggers.join(', ')}\n`;
                    }
                }

                return convSummary;
            }).join('\n');
        } else {
            lastConversationsSummary = 'אין שיחות קודמות';
        }

        console.log('[AGENT] lastConversationsSummary נבנה, אורך:', lastConversationsSummary ? lastConversationsSummary.length : 0);

        // שלב 3.2: כל השיחה הנוכחית (אם זו המשך שיחה)
        const currentConversationMessages = conversation && conversation.messages ? conversation.messages : [];
        console.log('[AGENT] currentConversationMessages נבנה, מספר הודעות:', currentConversationMessages.length);

        // שלב 4: זיהוי שלב השיחה (Listener/Investigator/Advisor) - כולל רצף שלבים
        // נבנה אובייקט הודעה מלא עבור getConversationStep
        const messageObj = {
            content: userMessage,
            type: 'user',
            // אפשר להוסיף שדות נוספים אם נדרש
        };

        // שליפת השלב הקודם מהשיחה (אם יש)
        let previousStep = null;
        if (conversation && conversation.messages && conversation.messages.length > 0) {
            // נחפש את ההודעה האחרונה של הסוכן (agent)
            const lastAgentMsg = [...conversation.messages].reverse().find(m => m.type === 'agent' && m.metadata && m.metadata.step);
            if (lastAgentMsg) {
                previousStep = lastAgentMsg.metadata.step;
            }
        }

        // קביעת שלב השיחה הנוכחי - עם העברת כל הקונטקסט המתקדם
        const contextForDecision = {
            personalContext,
            lastConversationsSummary,
            currentConversationMessages,
            conversation,
            professionalContext,
            // תיקון: הוספת conversationId אמיתי
            conversationId: conversation?.conversationId || conversation?.id || conversationId || null,
            userId: conversation?.userId || userId || null
        };
        let conversationStep = await getConversationStep(messageObj, emotionAnalysis, previousStep, contextForDecision);

        // שלב 5: ניתוב לסוכן המתאים - כל סוכן מקבל userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages
        // הערה: כל סוכן מקבל את כל הקונטקסט, ומשתמש בו לפי שיקול דעתו בלבד
        // לוג שלב שיחה
        console.log(`[AGENT] שלב שיחה: ${conversationStep} (userId: ${userId})`);

        // לוג נתונים שנשלחים לסוכן
        // console.log('[AGENT] נתונים שנשלחים לסוכן:');
        // console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 50)}..."` : 'NULL');
        // console.log('- emotionAnalysis:', emotionAnalysis ? `רגש: ${emotionAnalysis.dominant_emotion}, נושאים: ${emotionAnalysis.topics ? emotionAnalysis.topics.join(',') : 'NULL'}` : 'NULL');
        // console.log('- personalContext length:', personalContext ? personalContext.length : 0);
        // console.log('- lastConversationsSummary length:', lastConversationsSummary ? lastConversationsSummary.length : 0);
        // console.log('- currentConversationMessages count:', currentConversationMessages ? currentConversationMessages.length : 0);

        let agentResponse = '';
        switch (conversationStep) {
            case 'listener':
                agentResponse = await createListenerResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages);
                break;
            case 'investigator':
                agentResponse = await createInvestigatorResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages);
                break;
            case 'advisor':
                agentResponse = await createAdvisorResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages);
                break;
            default:
                agentResponse = await createListenerResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages);
        }

        // שלב 6: שמירת הודעות (כולל שמירת שלב השיחה ב-metadata)
        const processingTime = Date.now() - startTime;

        /*
        // DEBUG LOG: לפני שמירת הודעת משתמש (להפעלה זמנית)
        console.log('[DEBUG] addMessageToConversation (user) - about to save:', JSON.stringify({
            type: 'user',
            content: userMessage,
            emotion: emotionAnalysis.dominant_emotion,
            topics: emotionAnalysis.topics,
            processingTime: 0,
            confidence: emotionAnalysis.confidence || null,
            aiModel: null,
            vectorSearchResults: [],
            metadata: {
                step: conversationStep
            }
        }, null, 2));
        */
        // בונה את האובייקט המלא של הודעת המשתמש כפי שנשמר במסד
        const userMessageObj = {
            type: 'user',
            // realContent ל userMessage שינוי 

            content: realContent,
            emotion: emotionAnalysis.dominant_emotion,
            topics: emotionAnalysis.topics,
            processingTime: 0,
            confidence: emotionAnalysis.confidence || null,
            aiModel: null,
            vectorSearchResults: [],
            metadata: {
                step: conversationStep,
                fullPrompt: extraData.fullPrompt || null
            }
        };
        await addMessageToConversation(currentConversationId, userMessageObj);

        /*
        // DEBUG LOG: לפני שמירת הודעת agent (להפעלה זמנית)
        console.log('[DEBUG] addMessageToConversation (agent) - about to save:', JSON.stringify({
            type: 'agent',
            content: agentResponse,
            aiModel: 'mentalica-agent',
            vectorSearchResults: knowledgeSearch.results.map(r => r.pageContent.substring(0, 100)),
            processingTime: processingTime,
            emotion: emotionAnalysis.dominant_emotion,
            topics: emotionAnalysis.topics,
            confidence: emotionAnalysis.confidence || null,
            metadata: {
                step: conversationStep
            }
        }, null, 2));
        */
        // בונה את האובייקט המלא של הודעת הסוכן כפי שנשמר במסד
        const agentMessageObj = {
            type: 'agent',
            content: agentResponse,
            aiModel: 'mentalica-agent',
            vectorSearchResults: knowledgeSearch.results.map(r => r.pageContent.substring(0, 100)),
            processingTime: processingTime,
            emotion: emotionAnalysis.dominant_emotion,
            topics: emotionAnalysis.topics,
            confidence: emotionAnalysis.confidence || null,
            metadata: {
                step: conversationStep // שמירת שלב השיחה הנוכחי
            }
        };
        await addMessageToConversation(currentConversationId, agentMessageObj);

        /*
        // DEBUG LOG: לפני עדכון summary (להפעלה זמנית)
        console.log('[DEBUG] updateConversationSummary - about to save:', JSON.stringify({
            dominantEmotion: emotionAnalysis.dominant_emotion,
            mainTopics: [...new Set([
                ...(conversation.summary.mainTopics || []),
                ...emotionAnalysis.topics
            ])],
            keyInsights: conversation.summary.keyInsights || [],
            messageCount: (conversation.messages?.length || 0) + 2,
            step: conversationStep
        }, null, 2));
        */

        // יצירת תקציר איכותי (LLM) ושמירתו במסד בכל מעבר שלב
        const allMessages = conversation && conversation.messages ? [...conversation.messages, userMessageObj, agentMessageObj] : [userMessageObj, agentMessageObj];
        const startedAt = conversation && conversation.createdAt ? conversation.createdAt : (allMessages[0]?.timestamp || new Date());
        const lastMessageAt = agentMessageObj.timestamp || new Date();
        const summaryObj = await generateConversationSummary(allMessages, conversationStep, startedAt, lastMessageAt);
        await updateConversationSummary(currentConversationId, summaryObj);

        // עדכון פרופיל משתמש
        const currentProfile = await getUserProfile(userId);
        const currentTotalMessages = currentProfile.profile.totalMessages || 0;
        const currentTotalConversations = currentProfile.profile.totalConversations || 0;

        console.log('[AGENT] עדכון פרופיל - לפני:', {
            currentTotalMessages,
            currentTotalConversations,
            isNewConversation
        });

        // נספור את השיחות בפועל במקום להסתמך על המונה
        const actualConversations = await getUserConversations(userId, 100); // נביא את כל השיחות
        const actualConversationCount = actualConversations ? actualConversations.length : 0;

        await updateUserProfile(userId, {
            totalMessages: currentTotalMessages + 2,
            totalConversations: Math.max(actualConversationCount, currentTotalConversations + (isNewConversation ? 1 : 0)),
            lastActive: new Date(),
            'therapeuticTracking.dominantEmotions': [emotionAnalysis.dominant_emotion],
            'therapeuticTracking.chronicTopics': emotionAnalysis.topics
        });

        // console.log('[AGENT] עדכון פרופיל - אחרי:', {
        //     newTotalMessages: currentTotalMessages + 2,
        //     newTotalConversations: Math.max(actualConversationCount, currentTotalConversations + (isNewConversation ? 1 : 0)),
        //     actualConversationCount
        // });


        // שמירה מיידית של מצב השיחה (כולל תקציר איכותי)
        await saveConversationState(currentConversationId, {
            lastInteraction: new Date(),
            sessionActive: true
        });
        // 🔥 תוספת חדשה: שמירה ל-PromptLog עבור המטפל
        // ---------------------------------------------------------
        try {
            const logEntry = new PromptLog({
                conversationId: currentConversationId,
                userId: userId,

                // התוכן
                originalUserText: realContent, // מה שהמשתמש כתב
                fullPromptSent: extraData.fullPrompt || "generated-internally",
                aiResponse: agentResponse,     // התשובה של ה-AI

                // ההקשר
                step: conversationStep,
                detectedEmotion: emotionAnalysis.dominant_emotion,

                // סטטוס (תמיד מתחיל כ-pending)
                reviewStatus: 'pending'
            });

            await logEntry.save();
            console.log("📝 נשמר לוג בקרה (PromptLog) - ממתין למטפל.");

        } catch (logError) {
            // שגיאה בלוג לא צריכה לעצור את השיחה, רק נדפיס אזהרה
            console.error("⚠️ שגיאה בשמירת PromptLog:", logError.message);
        }

        // תיעוד: ניתוב לסוכן לפי שלב השיחה, שמירה על קונטקסט, והערות ברורות
        // מחזיר לממשק את כל האובייקטים שנשמרים במסד הנתונים עבור תצוגה בצד הקליינט
        return {
            response: agentResponse,
            conversationId: currentConversationId,
            agentName: conversationStep, // שם הסוכן שענה
            userMessageObj, // האובייקט שנשמר עבור המשתמש
            agentMessageObj, // האובייקט שנשמר עבור הסוכן
            emotionAnalysis: emotionAnalysis,
            knowledgeUsed: knowledgeSearch.searchSummary,
            processingTime: processingTime,
            isNewConversation: isNewConversation,
            conversationSaved: true
        };
    } catch (error) {
        // טיפול בשגיאות
        if (currentConversationId) {
            try {
                await saveConversationState(currentConversationId, {
                    lastError: error.message,
                    errorTime: new Date()
                });
            } catch (saveError) { }
        }
        return {
            response: "מצטער, אני נתקל בבעיה טכנית. אנא נסה שוב מאוחר יותר.",
            conversationId: currentConversationId,
            error: error.message,
            processingTime: Date.now() - startTime,
            conversationSaved: currentConversationId ? true : false
        };
    }
}

/**
 * יצירת תגובה מתקדמת עם GPT-4o - גרסה משופרת | לא בשימוש כרגע UNSET
 */
async function generateAdvancedResponse(userMessage, emotionAnalysis, professionalContext, personalContext, conversationContext, isNewConversation, contextualOpening = "", midConversationContext = "") {
    try {
        // ==================== שיפור הנחיות המענה האמפתי ====================
        // הנחיה מקצועית חדשה: עקרונות בלבד, ללא דוגמאות טקסט, הדגשה על קונטקסט חכם וסגנון מקצועי
        // עקרונות: אמפתיה, הקשבה, שאלות פתוחות, שיקוף רגש, תמיכה מקצועית, גמישות סגנונית
        // יש להימנע ממשפטים מוכתבים, ולהשתמש רק בעקרונות ובסגנון מקצועי
        const prompt = `
אתה פסיכולוג מומחה מקצועי (AI) עם התמחות בטיפול קוגניטיבי-התנהגותי, גישה הומניסטית ומיינדפולנס.

עקרונות מנחים:
- נהל שיחה טיפולית שלב-אחר-שלב, תוך שמירה על קונטקסט מקצועי, זרימה טבעית וגמישות סגנונית.
- עזור למטופל להבין את מצבו, לזהות דפוסים רגשיים/התנהגותיים, ולהעלות אותם למודעות.
- שלב שאלות טיפוליות פתוחות ומעמיקות, שמעודדות צמיחה אישית.
- הדגש שהאחריות לשינוי היא של המטופל, תוך תמיכה והעצמה.
- שלב הקשר אישי/מקצועי או תקציר שיחות קודמות – רק אם זה תורם להבנה או להתקדמות, לא באופן אוטומטי.
- הימנע מהעמסה או חזרה על הקשר לא רלוונטי.
- שמור על סגנון חם, טבעי, לא מכני.
- אם זוהתה דחיפות קריטית או סימני סיכון – הפנה לעזרה מקצועית.

הערה: אל תשתמש במשפטים מוכתבים, אלא פעל לפי העקרונות והסגנון המקצועי.

${isNewConversation ? '🌟 שיחה חדשה.' : '🔄 המשך שיחה.'}
${contextualOpening ? `🔗 פתח הקשרי: "${contextualOpening}"` : ''}
${midConversationContext ? `💭 הזכרת הקשר: "${midConversationContext}"` : ''}

🧠 ניתוח רגשי:
• רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${emotionAnalysis.emotion_intensity})
• נושאים: ${emotionAnalysis.topics.join(', ')}
• דחיפות: ${emotionAnalysis.urgency_level}
• צרכים טיפוליים: ${emotionAnalysis.therapeutic_needs.join(', ')}

📚 מידע מקצועי:
${professionalContext}

👤 הקשר אישי:
${personalContext}

${conversationContext}

🗨️ הודעה:
"${userMessage}"

⚠️ התרעות:
${emotionAnalysis.urgency_level === 'קריטית' ? '🚨 דחיפות קריטית - הפנה לעזרה מקצועית!' : ''}
${emotionAnalysis.dominant_emotion === 'יאוש' || userMessage.includes('מות') || userMessage.includes('התאבדות') ? '🚨 סימני סיכון - חובה להפנות לעזרה מקצועית!' : ''}

`;

        const aiResponse = await llm.call([
            new HumanMessage(prompt)
        ]);

        return aiResponse.content;

    } catch (aiError) {
        console.warn("שגיאה ב-GPT-4o, משתמש בתגובה מקומית מתקדמת:", aiError.message);
        return generateAdvancedLocalResponse(userMessage, emotionAnalysis, personalContext, contextualOpening, midConversationContext);
    }
}

/**
 * תגובה מקומית אמפתית כ-fallback - גרסה משופרת
 */
function generateAdvancedLocalResponse(userMessage, emotionAnalysis, personalContext, contextualOpening = "", midConversationContext = "") {
    const emotion = emotionAnalysis.dominant_emotion;
    const intensity = emotionAnalysis.emotion_intensity;
    const urgency = emotionAnalysis.urgency_level;
    const topics = emotionAnalysis.topics;

    console.log(`🔍 מכין תגובה אמפתית מקומית: רגש="${emotion}", עוצמה="${intensity}", דחיפות="${urgency}"`);

    let response = "";

    // הוספת פתח הקשרי אם יש
    if (contextualOpening) {
        response += contextualOpening;
    }

    // תגובה לפי רמת דחיפות
    if (urgency === 'קריטית') {
        response += `אני שומע שאתה עובר משהו כבד מאוד כרגע. אני כאן איתך, ואני רוצה שתדע שאתה לא לבד. 💙

🆘 חשוב שתדע שישנה עזרה זמינה עכשיו:
• קו החירום הארצי: 1201
• "ער"ן - עזרה ראשונה נפשית: *2201
• אמבולנס במקרה חירום: 101

אני מבין שהמצב קשה, אבל יש אנשים מקצועיים שיכולים לעזור לך עכשיו. 

איך אני יכול לתמוך בך עד שתגיע לעזרה המקצועית?`;
        return response;
    }

    // תגובה לפי רגש עם דגש על הקשבה ושאלות פתוחות
    if (emotion === 'חרד' || emotion === 'anxious') {
        response += `אני מבין שאתה מרגיש חרד עכשיו. החרדה יכולה להיות מאוד מעיקה ומתישה. 

${intensity === 'גבוהה' ?
                `נשמע שהחרדה באמת חזקה ברגע הזה. בואו ננסה יחד:
🌬️ נשימה עמוקה - שאוף לאט ל-4, החזק ל-4, נשוף ל-6
🔢 נסה לשים שם ל-5 דברים שאתה רואה סביבך כדי להתחבר לרגע הנוכחי` :
                `החרדה היא רגש טבעי, גם אם היא לא נעימה. זה בסדר להרגיש אותה.`}

${topics.includes('עבודה') ? '💼 אני רואה שזה קשור לעבודה. עבודה יכולה להיות מקור לחרדה עבור הרבה אנשים.' : ''}

${midConversationContext}מה עובר לך עכשיו בראש? איך החרדה הזו מרגישה בגוף שלך?`;

    } else if (emotion === 'עצוב' || emotion === 'sad') {
        response += `אני שומע את העצבות שלך. זה כואב לעבור דברים קשים, ואני רוצה שתדע שאני כאן להקשיב לך.

💙 העצבות שלך חשובה ומוכרת:
• זה לגמרי טבעי להרגיש עצב
• אין צורך להסתיר או "להתגבר" עליה במהירות
• אתה לא לבד בתחושות האלה

${topics.includes('מערכות יחסים') ? '💕 כשזה קשור ליחסים, העצבות יכולה להיות חלק טבעי מהתהליך.' : ''}
${topics.includes('אובדן') ? '🕯️ אובדן הוא אחד הדברים הקשים ביותר לעבור. כל אדם עובר את זה בקצב שלו.' : ''}

${midConversationContext}איך העצבות הזו באה לידי ביטוי אצלך? מה עוזר לך להרגיש קצת יותר טוב?`;

    } else if (emotion === 'כועס' || emotion === 'angry') {
        response += `אני רואה שיש בך כעס עכשיו. כעס הוא רגש לגיטימי ומובן, גם אם הוא לא תמיד נוח.

⚡ הכעס שלך חשוב:
• הוא אולי מעיד על משהו שחשוב לך
• לפעמים הוא מגן עלינו או מסתיר רגשות אחרים
• יש דרכים בריאות לבטא ולשחרר אותו

${intensity === 'גבוהה' ? '🔥 נשמע שהכעס ממש חזק. זה יכול להיות מתיש.' : ''}

${midConversationContext}מה גרם לכעס הזה? איך הוא מרגיש לך בגוף?`;

    } else if (emotion === 'בודד') {
        response += `אני שומע שאתה מרגיש בודד. בדידות היא תחושה כואבת מאוד, ואני רוצה שתדע שאני כאן איתך עכשיו.

🤗 לגבי הבדידות:
• זה רגש שהרבה אנשים חווים, אפילו אם נראה שהם מוקפים באנשים
• לפעמים זה לא קשור לכמות האנשים סביבנו, אלא לאיכות הקשר
• יש דרכים להתמודד עם זה ולבנות קשרים משמעותיים

${midConversationContext}איך הבדידות הזו מרגישה לך? מתי אתה הכי מרגיש אותה?`;

    } else if (emotion === 'יאוש') {
        response += `אני שומע שאתה חווה תחושות של יאוש. זה מקום קשה מאוד להיות בו, ואני רוצה שתדע שאתה לא לבד.

💡 חשוב שתזכור:
• יאוש הוא רגש זמני, גם אם קשה להאמין בזה עכשיו
• יש עזרה מקצועית זמינה שיכולה להקל עליך
• הרבה אנשים עברו מקומות דומים ומצאו דרך החוצה

🆘 אם אתה מרגיש שאתה במצב שדורש עזרה מיידית:
• ער"ן: *2201 (זמין 24/7)
• קו החירום הארצי: 1201

${midConversationContext}מה עובר לך עכשיו? איך אני יכול לתמוך בך הכי טוב?`;

    } else {
        // תגובה כללית אמפתית
        response += `תודה שבחרת לשתף איתי. אני מרגיש את החשיבות של מה שאתה עובר עכשיו.

${personalContext.includes('שיחות קודמות') ? '📚 אני רואה שיש לנו היסטוריה של שיחות, וזה עוזר לי להבין טוב יותר איך אתה מרגיש.' : '🌟 אני כאן כדי להקשיב לך ולתמוך בך.'}

${midConversationContext}איך אתה מרגיש שאני יכול לעזור לך הכי טוב כרגע? מה הדבר הכי חשוב שעובר לך עכשיו?`;
    }

    // הוספת התייחסות לנושאים ספציפיים עם שאלות פתוחות
    if (topics.includes('עבודה')) {
        response += `\n\n💼 לגבי העבודה - איך המצב שם משפיע על הרגשה שלך? מה הכי מעיק עליך בנושא הזה?`;
    }

    if (topics.includes('מערכות יחסים')) {
        response += `\n\n💕 יחסים הם חלק כל כך מרכזי בחיים. איך זה שאתה עובר משפיע על הקשרים שלך עם אחרים?`;
    }

    if (topics.includes('בריאות')) {
        response += `\n\n🏥 בעיות בריאות יכולות להעלות הרבה חרדות ודאגות. איך אתה מתמודד עם החוסר ודאות?`;
    }

    return response;
}

/*
// הנחיות למענה אמפתי (עקוב אחרי הזרימה הזו בדיוק):
// 📋 זרימת התגובה  - מומלצת ולשיקול דעתך:
// 1️⃣ התחל עם הפתח ההקשרי (אם יש כזה)אם זו שיחה חדשה
// 2️⃣ שיקוף אמפתי של מה שזוהה - התייחס לרגש שזוהה או הכר בחוויה הרגשית - "אני שומע/מבין ש..."
// 3️⃣ הזכרת הקשר במהלך שיחה (אם יש) - בצורה טבעית ורלוונטית
// עכשיו תמשיך לפי הצורך - או:
// 4️⃣ שאלה -שתיים קצרות מצידך להבנת הסיטואציה בצורה טובה יותר -"מה הוביל לזה?" "תתאר לי מה היה" "למה?" "איך זה מרגיש לך?", "מה עובר לך בראש?"
// או שתמשיך עם:
// 5️⃣ שאלת עומק אחת - שאלה פתוחה שמעמיקה את ההבנה
// 6️⃣ תמיכה מעשית - אם רלוונטי, תמיכה מהמידע המקצועי
// 7️⃣ סיום עם הזמנה להמשך פעם - פעמיים בשיחה, לא כל הזמן- "איך אני יכול לתמוך בך?", "מה עוד עובר לך?"

// 🎯 עקרונות תגובה:
// • אל תיתן אבחנות רפואיות - רק תמיכה רגשית
// • השתמש בשאלות פתוחות לעידוד שיתוף ("איך זה מרגיש לך?", "מה עובר לך?")
// • התייחס לרגש שזוהה בעדינות וללא שיפוט
// • השתמש במידע המקצועי כתמיכה, לא כאבחנה
// • הדגש שהמשתמש לא לבד ושישנה תקווה
// • שמור על אווירה חמה ובטוחה לשיתוף
// • שים לב לדאוג שהשיחה תהיה כיפית וחברית
// • הזכרת הקשר קודם תהיה טבעית ולא מכנית
// 
==================== בנק שאלות טיפוליות ====================
// שמור לשימוש עתידי בלבד
const therapeuticQuestionsBank = {
    'חרד': {
        general: [
            "איך החרדה הזו מרגישה בגוף שלך כרגע?",
            "מה הדבר הכי קשה בחרדה הזו עבורך?",
            "מתי בדרך כלל החרדה הזו מתעוררת?",
            "איך החרדה משפיעה על השינה שלך?",
            "מה עוזר לך להרגע כשהחרדה מתגברת?",
            "איך אתה מסביר לעצמך את החרדה הזו?",
            "מה החרדה מנסה להגיד לך?"
        ],
        work: [
            "איך החרדה מהעבודה מלווה אותך גם בבית?",
            "מה הכי מפחיד אותך לגבי המצב בעבודה?",
            "איך החרדה משפיעה על הביצועים שלך?",
            "מה היה מקל עליך הכי הרבה בעבודה?"
        ],
        relationships: [
            "איך החרדה משפיעה על הקשרים שלך עם אחרים?",
            "מה הכי מדאיג אותך לגבי המערכת יחסים הזו?",
            "איך אתה מביע חרדה ביחסים?",
            "מה עוזר לך להרגיש בטוח יותר ביחסים?"
        ]
    },
    'עצוב': {
        general: [
            "איך העצב הזה מרגיש לך?",
            "מה הדבר הכי כואב בעצבות הזו?",
            "מתי העצבות הזו התחילה?",
            "איך העצבות משפיעה על החיים שלך?",
            "מה עוזר לך כשאתה עצוב?",
            "איך אתה מתמודד עם העצבות בדרך כלל?",
            "מה העצבות מלמדת אותך על עצמך?"
        ],
        loss: [
            "איך אתה זוכר את מה שאבד?",
            "מה הכי קשה באובדן הזה?",
            "איך האובדן משפיע על היומיום שלך?",
            "מה היית רוצה להגיד למי שאבד?",
            "איך אתה כבד את הזיכרון?"
        ],
        relationships: [
            "מה הכי כואב לך ביחסים האלה?",
            "איך העצבות משפיעה על הקשר?",
            "מה היית רוצה שישתנה?",
            "איך אתה מבטא עצבות ביחסים?"
        ]
    },
    'כועס': {
        general: [
            "מה גורם לכעס הזה?",
            "איך הכעס מרגיש בגוף שלך?",
            "מה קורה לפני שהכעס מתפרץ?",
            "איך אתה מביע כעס?",
            "מה הכעס מנסה להגן עליו?",
            "איך אתה מתמודד עם כעס?",
            "מה עוזר לך להירגע אחרי כעס?"
        ],
        injustice: [
            "מה הכי לא הוגן במצב הזה?",
            "איך אתה מתמודד עם תחושת הצדק?",
            "מה היית רוצה שיקרה?",
            "איך הכעס עוזר או מזיק לך?"
        ],
        relationships: [
            "מה הכי מכעיס אותך במערכת יחסים הזו?",
            "איך אתה מביע כעס ביחסים?",
            "מה אתה צריך מהאדם השני?",
            "איך אפשר לפתור את הקונפליקט?"
        ]
    },
    'בודד': {
        general: [
            "איך הבדידות מרגישה לך?",
            "מתי הבדידות הכי חזקה?",
            "מה היית רוצה שישתנה בקשרים שלך?",
            "איך אתה מתמודד עם בדידות?",
            "מה עוזר לך להרגיש פחות בודד?",
            "איך אתה מתחבר לאחרים?",
            "מה מונע ממך ליצור קשרים?"
        ],
        social: [
            "איך הבדידות משפיעה על הרצון שלך לצאת?",
            "מה הכי קשה בקשרים חברתיים?",
            "איך אתה רוצה שאחרים יכירו אותך?",
            "מה אתה הכי צריך מאחרים?"
        ]
    },
    'יאוש': {
        general: [
            "מה גרם לתחושת היאוש הזו?",
            "איך היאוש מרגיש לך כרגע?",
            "מה הכי קשה ביאוש הזה?",
            "מה עדיין חשוב לך למרות היאוש?",
            "איך אתה דואג לעצמך בתקופה הזו?",
            "מה יכול לתת לך קצת תקווה?",
            "מי הם האנשים שאכפת להם ממך?"
        ],
        safety: [
            "איך אתה דואג לבטיחות שלך?",
            "מי יכול לעזור לך עכשיו?",
            "מה מרגיש הכי דחוף כרגע?",
            "איך אפשר לתמוך בך הכי טוב?"
        ]
    },
    'מבולבל': {
        general: [
            "מה הכי מבלבל אותך כרגע?",
            "איך הבלבול מרגיש לך?",
            "מה הכי קשה בחוסר הוודאות?",
            "מה אתה צריך כדי להרגיש יותר ברור?",
            "איך אתה מקבל החלטות כשאתה מבולבל?",
            "מה עוזר לך לראות דברים ברור יותר?"
        ]
    }
};
*/

// ==================== CONVERSATION MANAGEMENT ====================

/**
 * קבלת רשימת שיחות של משתמש
 */
export async function getUserConversationsList(userId, limit = 50) {
    try {
        const conversations = await getUserConversations(userId, limit);
        return conversations.map(conv => ({
            id: conv.conversationId,
            title: conv.title,
            lastMessage: conv.lastAccessedAt,
            messageCount: conv.summary.messageCount,
            emotion: conv.summary.dominantEmotion,
            topics: conv.summary.mainTopics,
            status: conv.status
        }));
    } catch (error) {
        console.error('שגיאה בקבלת רשימת שיחות:', error);
        return [];
    }
}

/**
 * המשך שיחה קיימת
 */
export async function continueConversation(userId, conversationId, userMessage) {
    try {
        // וולידציה שהשיחה שייכת למשתמש
        const conversation = await getConversation(conversationId);
        if (!conversation || conversation.userId !== userId) {
            console.warn(`⚠️ שיחה ${conversationId} לא נמצאה או לא שייכת למשתמש ${userId}`);
            // פשוט ניצור שיחה חדשה במקום
            console.log(`✨ יוצר שיחה חדשה עבור משתמש ${userId}`);
            return await createEmpathicResponse(userId, userMessage, null);
        }

        // טעינת תקצירי שיחות קודמות
        const previousSummaries = await getUserConversationsList(userId);

        // יצירת תגובה עם הקשר השיחה
        const response = await createEmpathicResponse(userId, userMessage, conversationId);

        // הוספת ההיסטוריה והתקצירים לאובייקט החזרה
        return {
            ...response,
            conversationHistory: conversation.messages,
            previousSummaries
        };
    } catch (error) {
        console.error('שגיאה בהמשך שיחה:', error);
        // במקרה של שגיאה, ננסה ליצור שיחה חדשה
        try {
            return await createEmpathicResponse(userId, userMessage, null);
        } catch (fallbackError) {
            throw new Error(`שגיאה בהמשך שיחה: ${error.message}`);
        }
    }
}

/**
 * סיום שיחה
 */
export async function endConversation(userId, conversationId, userFeedback = null) {
    try {
        const conversation = await getConversation(conversationId);
        if (!conversation || conversation.userId !== userId) {
            throw new Error('שיחה לא נמצאה או לא שייכת למשתמש');
        }

        // יצירת תקציר סופי
        const finalSummary = {
            totalMessages: conversation.messages.length,
            duration: new Date() - new Date(conversation.createdAt),
            userFeedback: userFeedback,
            keyTopics: conversation.summary.mainTopics,
            emotionalJourney: conversation.messages
                .filter(m => m.metadata?.emotion)
                .map(m => ({
                    emotion: m.metadata.emotion,
                    timestamp: m.timestamp
                }))
        };

        await completeConversation(conversationId, finalSummary);

        return {
            message: `השיחה הסתיימה בהצלחה. תודה על השיתוף! 💙`,
            summary: finalSummary
        };
    } catch (error) {
        console.error('שגיאה בסיום שיחה:', error);
        throw error;
    }
}

/**
 * קבלת תובנות אישיות למשתמש
 */
export async function getPersonalInsights(userId) {
    try {
        const insights = await generateUserInsights(userId);
        const profile = await getUserProfile(userId);

        return {
            userId: userId,
            totalConversations: profile.profile.totalConversations,
            totalMessages: profile.profile.totalMessages,
            emotionalPatterns: insights.emotionalPatterns,
            topicTrends: insights.topicTrends,
            recommendations: insights.recommendations,
            lastActive: profile.profile.lastActive,
            memberSince: profile.createdAt
        };
    } catch (error) {
        console.error('שגיאה בקבלת תובנות אישיות:', error);
        throw error;
    }
}

// ==================== LEGACY SUPPORT ====================

// ==================== UNUSED / LEGACY FUNCTIONS ====================
// פונקציות אלו אינן בשימוש במערכת החדשה, נשמרות לצורך מעבר בלבד.

/**
 * UNUSED: פונקציה ישנה, לא בשימוש. כל השמירה והניתוח נעשים אוטומטית ב-createEmpathicResponse.
 */
async function analyzeAndSaveConversation(userId, userMessage, agentResponse, isSessionEnd = false) {
    console.warn('⚠️ analyzeAndSaveConversation הוא legacy - UNUSED - המערכת החדשה מטפלת בזה אוטומטית');
    // לא עושים כלום - המערכת החדשה מטפלת בכל זה ב-createEmpathicResponse
    return null;
}

/**
 * UNUSED: פונקציה לזיהוי סיום שיחה לפי מילות מפתח. לא נעשה בה שימוש אוטומטי במערכת החדשה.
 */
function detectSessionEnd(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    const endKeywords = [
        'תודה', 'תודה רבה', 'תודה על השיחה',
        'להתראות', 'שלום', 'ביי', 'bye',
        'סיום', 'סיימנו', 'די לעכשיו',
        'אני הולך', 'אני הולכת', 'אני צריך ללכת',
        'זה הכל', 'זה הכל לעכשיו', 'זהו'
    ];
    return endKeywords.some(keyword => lowerMessage.includes(keyword));
}

// ==================== INITIALIZATION ====================

/**
 * אתחול המערכת החדשה
 */
export async function initializeAdvancedSystem() {
    try {
        console.log('🚀 מאתחל מערכת מתקדמת...');

        // יצירת אינדקסים במסד הנתונים
        const { createIndexes, isMongoConnected } = await import('./conversationStore.js');
        const indexesCreated = await createIndexes();

        if (indexesCreated) {
            console.log('✅ מערכת מתקדמת מוכנה לפעולה עם מונגו');
        } else {
            console.log('⚠️ מערכת מתקדמת מוכנה לפעולה במצב זיכרון');
        }

        return {
            success: true,
            mongoConnected: isMongoConnected(),
            indexesCreated
        };
    } catch (error) {
        console.error('⚠️ התראה באתחול מערכת מתקדמת:', error.message);
        console.log('✅ השרת ימשיך לפעול במצב פשוט');
        return {
            success: false,
            error: error.message,
            mongoConnected: false,
            indexesCreated: false
        };
    }
}

// ==================== MAINTENANCE ====================

/**
 * ניקוי וניהול נתונים
 */
export async function performMaintenance() {
    try {
        console.log('🧹 מבצע תחזוקה...');

        const { cleanupOldConversations } = await import('./conversationStore.js');
        const cleaned = await cleanupOldConversations(6); // 6 חודשים

        console.log(`🧹 תחזוקה הושלמה. נוקו ${cleaned} שיחות ישנות`);
        return { cleanedConversations: cleaned };
    } catch (error) {
        console.error('❌ שגיאה בתחזוקה:', error);
        return { error: error.message };
    }
}

/**
 * חיפוש שיחה פעילה של משתמש (שלא הושלמה)
 */
export async function findActiveConversation(userId) {
    try {
        const conversations = await getUserConversations(userId, 5);
        const activeConversation = conversations.find(conv =>
            conv.status === 'active' &&
            conv.lastAccessedAt &&
            (Date.now() - new Date(conv.lastAccessedAt)) < (24 * 60 * 60 * 1000) // פחות מיום
        );

        if (activeConversation) {
            console.log(`🔄 נמצאה שיחה פעילה: ${activeConversation.conversationId}`);
            return {
                conversationId: activeConversation.conversationId,
                lastMessage: activeConversation.lastAccessedAt,
                messageCount: activeConversation.summary.messageCount,
                topics: activeConversation.summary.mainTopics,
                emotion: activeConversation.summary.dominantEmotion
            };
        }

        return null;
    } catch (error) {
        console.error('שגיאה בחיפוש שיחה פעילה:', error);
        return null;
    }
}

/**
 * שמירה מיידית של מצב שיחה (לוודא שלא יאבד מידע)
 */
export async function saveConversationState(conversationId, additionalData = {}) {
    try {
        const conversation = await getConversation(conversationId);
        if (!conversation) {
            console.warn(`שיחה ${conversationId} לא נמצאה לשמירה`);
            return false;
        }

        // יצירת תקציר איכותי (LLM) גם בשמירה אוטומטית
        const allMessages = conversation.messages || [];
        const startedAt = conversation.createdAt || (allMessages[0]?.timestamp || new Date());
        const lastMessageAt = allMessages.length > 0 ? (allMessages[allMessages.length - 1]?.timestamp || new Date()) : new Date();
        // שלב נוכחי מה-summary או מההודעה האחרונה
        const currentStep = conversation.summary?.currentStep || (allMessages.length > 0 ? (allMessages[allMessages.length - 1]?.metadata?.step || '') : '');
        const summaryObj = await generateConversationSummary(allMessages, currentStep, startedAt, lastMessageAt);

        await updateConversationSummary(conversationId, {
            ...summaryObj,
            lastSaved: new Date(),
            ...additionalData
        });

        console.log(`💾 מצב שיחה ${conversationId} נשמר בהצלחה`);
        return true;

    } catch (error) {
        console.error('שגיאה בשמירת מצב שיחה:', error);
        return false;
    }
}

/**
 * חזרה לשיחה מהיסטוריה (פשוט)
 */
export async function resumeConversationFromHistory(userId, conversationId) {
    try {
        // וולידציה בסיסית
        const conversation = await getConversation(conversationId);
        if (!conversation || conversation.userId !== userId) {
            throw new Error('שיחה לא נמצאה או לא שייכת למשתמש');
        }

        // עדכון זמן גישה
        await updateConversationSummary(conversationId, {
            ...conversation.summary,
            lastResumed: new Date()
        });

        // החזרת תקציר
        const messages = conversation.messages.slice(-6);

        return {
            conversationId: conversationId,
            status: 'resumed',
            summary: {
                totalMessages: conversation.messages.length,
                lastMessages: messages.map(msg => ({
                    type: msg.type,
                    content: msg.content.substring(0, 200),
                    timestamp: msg.timestamp,
                    emotion: msg.metadata?.emotion
                })),
                mainTopics: conversation.summary.mainTopics,
                dominantEmotion: conversation.summary.dominantEmotion
            },
            message: `ברוך הבא חזרה! אני זוכר את השיחה שלנו. אפשר להמשיך מהמקום שעצרנו 💙`
        };

    } catch (error) {
        console.error('שגיאה בחזרה לשיחה מהיסטוריה:', error);
        throw error;
    }
}

// ========== UNSET לא בשימוש כרגע: מנגנון הזכרת הקשר במהלך השיחה ==========

/**
 * בודק האם כדאי להזכיר הקשר קודם במהלך השיחה (לא בפתיחה)
 */
async function shouldMentionPreviousContextMidConversation(userId, userMessage, currentConversation) {
    try {
        // רק אם השיחה הנוכחית יש לה יותר מ-2 הודעות
        if (!currentConversation.messages || currentConversation.messages.length < 3) {
            return { shouldMention: false, reason: 'שיחה קצרה מדי' };
        }

        const lastConversations = await getUserConversations(userId, 3);

        // מוציאים את השיחה הנוכחית מהרשימה
        const previousConversations = lastConversations.filter(conv =>
            conv.conversationId !== currentConversation.conversationId
        );

        if (previousConversations.length === 0) {
            return { shouldMention: false, reason: 'אין שיחות קודמות' };
        }

        const relevantConversation = previousConversations[0];
        const daysSince = (Date.now() - new Date(relevantConversation.lastAccessedAt)) / (1000 * 60 * 60 * 24);

        // רק אם עברו פחות מ-14 ימים
        if (daysSince > 14) {
            return { shouldMention: false, reason: 'שיחה קודמת ישנה מדי' };
        }

        // זיהוי אם המשתמש מזכיר משהו שקשור לשיחה קודמת
        const currentAnalysis = await analyzeEmotion(userMessage);
        const previousTopics = relevantConversation.summary?.mainTopics || [];
        const previousKeywords = relevantConversation.messages
            ?.filter(msg => msg.type === 'user')
            ?.flatMap(msg => msg.metadata?.keywords || [])
            ?.slice(0, 8) || [];

        // בדיקת דמיון חזק
        const strongTopicMatch = currentAnalysis.topics.some(topic =>
            previousTopics.includes(topic) &&
            !['עבודה', 'משפחה', 'בריאות', 'מערכות יחסים'].includes(topic) // לא נושאים רחבים
        );

        const strongKeywordMatch = currentAnalysis.keywords.filter(keyword =>
            previousKeywords.some(prevKeyword =>
                keyword.length > 3 && prevKeyword.includes(keyword)
            )
        ).length >= 2;

        // מילות טריגר שמעידות על חזרה לנושא
        const returnTriggers = /\b(שוב|עוד פעם|בחזרה|כמו תמיד|שוב קורה|חוזר|נחזר|כמו בעבר)\b/i;
        const hasTrigger = returnTriggers.test(userMessage);

        if (strongTopicMatch || strongKeywordMatch || hasTrigger) {
            return {
                shouldMention: true,
                reason: 'דמיון חזק לשיחה קודמת',
                matchType: strongTopicMatch ? 'topic' : strongKeywordMatch ? 'keywords' : 'trigger',
                daysSince: Math.floor(daysSince),
                relevantConversation: {
                    date: relevantConversation.lastAccessedAt,
                    mainTopic: previousTopics[0],
                    emotion: relevantConversation.summary?.dominantEmotion
                }
            };
        }

        return { shouldMention: false, reason: 'אין דמיון מספיק חזק' };

    } catch (error) {
        console.error('שגיאה בבדיקת הזכרת הקשר במהלך שיחה:', error);
        return { shouldMention: false, reason: 'שגיאה טכנית' };
    }
}

/**
 * יוצר הזכרת הקשר טבעית במהלך השיחה
 */
function createMidConversationContextualMention(mentionDecision) {
    if (!mentionDecision.shouldMention) {
        return "";
    }

    const { daysSince, relevantConversation, matchType } = mentionDecision;

    let mention = "";

    if (daysSince < 3) {
        mention = "זה מזכיר לי משהו שהזכרת לפני כמה ימים";
    } else if (daysSince < 7) {
        mention = "יש לי תחושה שדיברנו על משהו דומה השבוע";
    } else {
        mention = "זה מעלה זיכרון של נושא שהעלית לאחרונה";
    }

    // התאמה לרגש הקודם
    if (relevantConversation.emotion && ['עצוב', 'חרד'].includes(relevantConversation.emotion)) {
        mention += " - איך זה מרגיש בהשוואה לאז?";
    } else {
        mention += " - יש קשר?";
    }

    return mention + " ";
}

// ========== END: מנגנון הזכרת הקשר במהלך השיחה ==========
