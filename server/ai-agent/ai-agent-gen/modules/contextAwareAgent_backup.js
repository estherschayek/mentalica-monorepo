/**
 * contextAwareAgent.js
 * מודול ממוקד: זיהוי שלב השיחה בלבד עבור מערכת הסוכנים הטיפוליים.
 * מחזיר את סוג הסוכן המתאים: 'listener', 'investigator', 'advisor'.
 * הלוגיקה מבוססת על הודעת המשתמש וניתוח רגשי בלבד.
 * כל שאר הלוגיקה (תגובה, ניתוח רגשי, שמירת קונטקסט) מתבצעת בסוכנים הייעודיים.
 */

/**
 * זיהוי שלב השיחה (Listener, Investigator, Advisor) - גרסה מתקדמת
 * @param {Object} message - אובייקט הודעה (כולל content, type, וכו')
 * @param {Object} emotionAnalysis - תוצאת ניתוח רגשי מתקדם
 * @param {string} [currentStep] - השלב הנוכחי (לשימור רצף)
 * @param {Object} [context] - קונטקסט מתקדם (אופציונלי)
 * @param {Object} [context.personalContext] - הקשר אישי של המשתמש
 * @param {string} [context.lastConversationsSummary] - תקציר שיחות קודמות
 * @param {Array} [context.currentConversationMessages] - הודעות השיחה הנוכחית
 * @param {Object} [context.conversation] - אובייקט השיחה המלא
 * @returns {'listener'|'investigator'|'advisor'}
 *
 * לוגיקה מתקדמת:
 * - שקלול מרובה גורמים: רגש + הקשר + היסטוריה + זמן שיחה
 * - ניתוח דפוסי רגש היסטוריים
 * - התחשבות בהתקדמות טיפולית
 * - מעברים חלקים בין סוכנים
 */
function getConversationStep(message, emotionAnalysis, currentStep = null, context = {}) {
    // הגנה על קלטים
    if (!message || !emotionAnalysis) return 'listener';

    // הכנת נתונים לניתוח מתקדם
    const { personalContext, lastConversationsSummary, currentConversationMessages, conversation } = context;
    
    // DEBUG: הדפסת קלטים לפונקציה
    console.log('[getConversationStep] message:', message?.content?.substring(0, 50));
    console.log('[getConversationStep] emotionAnalysis:', emotionAnalysis);
    console.log('[getConversationStep] currentStep:', currentStep);
    console.log('[getConversationStep] context keys:', Object.keys(context));

    // ===== מערכת ניקוד מתקדמת =====
    let listenerScore = 0;
    let investigatorScore = 0;
    let advisorScore = 0;

    // === 1. ניתוח רגשי ואינטנציה ===
    if (emotionAnalysis.emotion_intensity === 'גבוהה' || emotionAnalysis.urgency_level === 'קריטית') {
        listenerScore += 30; // רגש חזק = צריך תמיכה רגשית
        console.log('[Score] רגש חזק +30 ל-listener');
    }
    
    if (emotionAnalysis.intent) {
        if (emotionAnalysis.intent.includes('פורקן רגשי') || emotionAnalysis.intent.includes('תמיכה')) {
            listenerScore += 25;
            console.log('[Score] intent פורקן רגשי +25 ל-listener');
        }
        if (emotionAnalysis.intent.includes('חקירה') || emotionAnalysis.intent.includes('הבנה')) {
            investigatorScore += 25;
            console.log('[Score] intent חקירה +25 ל-investigator');
        }
        if (emotionAnalysis.intent.includes('עצה') || emotionAnalysis.intent.includes('פתרון') || emotionAnalysis.intent.includes('המלצה')) {
            advisorScore += 30;
            console.log('[Score] intent עצה +30 ל-advisor');
        }
    }

    // === 2. ניתוח תוכן ההודעה ===
    const messageContent = message.content || '';
    const questionMarks = (messageContent.match(/\?/g) || []).length;
    if (questionMarks >= 2) {
        investigatorScore += 20; // שאלות מרובות = רצון לחקור
        console.log('[Score] שאלות מרובות +20 ל-investigator');
    }

    // מילות מפתח לכל סוכן
    const listenerKeywords = ['כואב', 'קשה', 'עצוב', 'לחוץ', 'מפחד', 'בודד', 'תמיכה'];
    const investigatorKeywords = ['למה', 'איך', 'מתי', 'מה גורם', 'אני רוצה להבין', 'מה קורה'];
    const advisorKeywords = ['מה לעשות', 'תן לי עצה', 'איך אני יכול', 'מה כדאי', 'עזור לי'];

    listenerKeywords.forEach(keyword => {
        if (messageContent.includes(keyword)) {
            listenerScore += 15;
            console.log(`[Score] מילת מפתח "${keyword}" +15 ל-listener`);
        }
    });

    investigatorKeywords.forEach(keyword => {
        if (messageContent.includes(keyword)) {
            investigatorScore += 15;
            console.log(`[Score] מילת מפתח "${keyword}" +15 ל-investigator`);
        }
    });

    advisorKeywords.forEach(keyword => {
        if (messageContent.includes(keyword)) {
            advisorScore += 15;
            console.log(`[Score] מילת מפתח "${keyword}" +15 ל-advisor`);
        }
    });

    // === 3. ניתוח היסטוריה ואורך שיחה ===
    const messageCount = currentConversationMessages?.length || 0;
    
    if (messageCount <= 2) {
        listenerScore += 20; // שיחה חדשה = התחל עם האזנה
        console.log('[Score] שיחה חדשה +20 ל-listener');
    } else if (messageCount >= 4 && messageCount <= 8) {
        investigatorScore += 15; // שיחה באמצע = זמן לחקור
        console.log('[Score] שיחה באמצע +15 ל-investigator');
    } else if (messageCount > 8) {
        advisorScore += 20; // שיחה ארוכה = זמן לעצות
        console.log('[Score] שיחה ארוכה +20 ל-advisor');
    }

    // === 4. ניתוח דפוסי רגש ממשתמש ===
    if (personalContext?.profile?.dominantEmotions) {
        const chronicEmotions = ['עצב', 'חרדה', 'דיכאון', 'בדידות'];
        const hasChronicEmotion = personalContext.profile.dominantEmotions.some(emotion => 
            chronicEmotions.includes(emotion)
        );
        if (hasChronicEmotion) {
            investigatorScore += 10; // רגשות כרוניים = צריך להבין את הסיבות
            console.log('[Score] רגשות כרוניים +10 ל-investigator');
        }
    }

    // === 5. זיהוי מעבר הטבעי לפי שלב קודם ===
    if (currentStep) {
        if (currentStep === 'listener' && emotionAnalysis.emotion_intensity !== 'גבוהה') {
            investigatorScore += 10; // מעבר טבעי מהאזנה לחקירה
            console.log('[Score] מעבר טבעי מ-listener +10 ל-investigator');
        }
        if (currentStep === 'investigator' && messageCount > 6) {
            advisorScore += 10; // אחרי חקירה ארוכה = זמן לעצות
            console.log('[Score] מעבר טבעי מ-investigator +10 ל-advisor');
        }
        if (currentStep === 'advisor' && emotionAnalysis.emotion_intensity === 'גבוהה') {
            listenerScore += 15; // אם היה advisor אבל רגש התעצם = חזור להאזנה
            console.log('[Score] מעבר חזרה מ-advisor +15 ל-listener');
        }
    }

    // === 6. תוצאה סופית ===
    const scores = {
        listener: listenerScore,
        investigator: investigatorScore,
        advisor: advisorScore
    };

    console.log('[Score] תוצאות סופיות:', scores);

    // מציאת הניקוד הגבוה ביותר
    const winner = Object.entries(scores).reduce((max, [agent, score]) => 
        score > max.score ? { agent, score } : max, 
        { agent: 'listener', score: 0 }
    );

    console.log(`[getConversationStep] החלטה: ${winner.agent} (ניקוד: ${winner.score})`);
    return winner.agent;
}


// === 7. ניתוח דפוסי התקדמות בשיחות קודמות ===
    if (lastConversationsSummary && lastConversationsSummary.length > 0) {
        // אם בשיחות הקודמות היה הרבה advisor, כדאי להתחיל עם investigator
        const hasFrequentAdvice = lastConversationsSummary.includes('advisor') || 
                                lastConversationsSummary.includes('עצה') ||
                                lastConversationsSummary.includes('המלצה');
        if (hasFrequentAdvice) {
            investigatorScore += 8;
            console.log('[Score] יש הרבה עצות בהיסטוריה +8 ל-investigator');
        }

        // אם יש דפוס של רגשות חזקים בהיסטוריה
        const hasEmotionalHistory = lastConversationsSummary.includes('חרדה') || 
                                   lastConversationsSummary.includes('עצב') ||
                                   lastConversationsSummary.includes('דיכאון');
        if (hasEmotionalHistory && emotionAnalysis.emotion_intensity !== 'נמוכה') {
            listenerScore += 12;
            console.log('[Score] דפוס רגשי בהיסטוריה +12 ל-listener');
        }
    }

    // === 8. ניתוח זרימת השיחה הנוכחית ===
    if (currentConversationMessages && currentConversationMessages.length > 0) {
        // ספירת סוכנים בשיחה הנוכחית
        const agentSteps = currentConversationMessages
            .filter(msg => msg.type === 'agent' && msg.metadata?.step)
            .map(msg => msg.metadata.step);

        const stepCounts = {
            listener: agentSteps.filter(step => step === 'listener').length,
            investigator: agentSteps.filter(step => step === 'investigator').length,
            advisor: agentSteps.filter(step => step === 'advisor').length
        };

        // אם יש יותר מדי מאותו סוכן - כדאי לגוון
        if (stepCounts.listener >= 3) {
            investigatorScore += 15;
            console.log('[Score] יותר מדי listener בשיחה +15 ל-investigator');
        }
        if (stepCounts.investigator >= 3) {
            advisorScore += 15;
            console.log('[Score] יותר מדי investigator בשיחה +15 ל-advisor');
        }
        if (stepCounts.advisor >= 2) {
            listenerScore += 10;
            console.log('[Score] יותר מדי advisor בשיחה +10 ל-listener');
        }

        // ניתוח התקדמות רגשית בשיחה
        const userEmotions = currentConversationMessages
            .filter(msg => msg.type === 'user' && msg.metadata?.emotion)
            .map(msg => msg.metadata.emotion);

        if (userEmotions.length >= 2) {
            const lastEmotion = userEmotions[userEmotions.length - 1];
            const prevEmotion = userEmotions[userEmotions.length - 2];
            
            // אם הרגש השתפר - כדאי לתת עצות
            const positiveEmotions = ['שמח', 'רגוע', 'מקווה', 'אופטימי'];
            const isImproving = !positiveEmotions.includes(prevEmotion) && positiveEmotions.includes(lastEmotion);
            
            if (isImproving) {
                advisorScore += 20;
                console.log('[Score] שיפור רגשי +20 ל-advisor');
            }
        }
    }

    // === 9. ניתוח זמן וקצב השיחה ===
    if (conversation?.createdAt) {
        const sessionDuration = Date.now() - new Date(conversation.createdAt).getTime();
        const minutes = sessionDuration / (1000 * 60);
        
        if (minutes > 15) {
            advisorScore += 10; // שיחה ארוכה = זמן לסיכום ועצות
            console.log('[Score] שיחה ארוכה (15+ דקות) +10 ל-advisor');
        }
    }

    // === 10. תוצאה סופית ===
    const scores = {
        listener: listenerScore,
        investigator: investigatorScore,
        advisor: advisorScore
    };

    console.log('[Score] תוצאות סופיות:', scores);

    // מציאת הניקוד הגבוה ביותר
    const winner = Object.entries(scores).reduce((max, [agent, score]) => 
        score > max.score ? { agent, score } : max, 
        { agent: 'listener', score: 0 }
    );

    console.log(`[getConversationStep] החלטה: ${winner.agent} (ניקוד: ${winner.score})`);
    return winner.agent;
}

// ייצוא הפונקציה הראשית
export { getConversationStep };

