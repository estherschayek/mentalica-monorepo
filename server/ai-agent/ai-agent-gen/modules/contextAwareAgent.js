/**
 * contextAwareAgent.js
 * מודול ממוקד: זיהוי שלב השיחה בלבד עבור מערכת הסוכנים הטיפוליים.
 * מחזיר את סוג הסוכן המתאים: 'listener', 'investigator', 'advisor'.
 * הלוגיקה מבוססת על הודעת המשתמש וניתוח רגשי בלבד.
 * כל שאר הלוגיקה (תגובה, ניתוח רגשי, שמירת קונטקסט) מתבצעת בסוכנים הייעודיים.
 */

/**
 * זיהוי שלב השיחה (Listener, Investigator, Advisor)
 * @param {Object} message - אובייקט הודעה (כולל content, type, וכו')
 * @param {Object} emotionAnalysis - תוצאת ניתוח רגשי (emotion, intent, intensity, וכו')
 * @param {string} [currentStep] - אופציונלי: השלב הנוכחי (לשימור רצף)
 * @returns {'listener'|'investigator'|'advisor'}
 *
 * לוגיקה לדוגמה (ניתן להרחיב):
 * - אם זו הודעה ראשונה/רגש חזק/בלבול → listener
 * - אם יש שיקוף/העמקה/שאלה פתוחה → investigator
 * - אם יש בקשה לעצה/סיכום/המלצה → advisor
 */
function getConversationStep(message, emotionAnalysis, currentStep = null) {
    // הגנה על קלטים
    if (!message || !emotionAnalysis) return 'listener';

    // DEBUG: הדפסת קלטים לפונקציה
    console.log('[getConversationStep] message:', message, 'emotionAnalysis:', emotionAnalysis, 'currentStep:', currentStep);

    // דוגמה: אם יש רגש חזק או בלבול, נתחיל ב-listener
    if (emotionAnalysis.emotion_intensity === 'גבוהה' || emotionAnalysis.intent === 'פורקן רגשי' || emotionAnalysis.intent === 'בלבול') {
        console.log('[getConversationStep] החלטה: listener (רגש חזק/בלבול)');
        return 'listener';
    }

    // אם המשתמש מבקש עזרה, עצה, או סיכום → advisor
    if (emotionAnalysis.intent && (
        emotionAnalysis.intent.includes('עצה') ||
        emotionAnalysis.intent.includes('המלצה') ||
        emotionAnalysis.intent.includes('סיכום')
    )) {
        console.log('[getConversationStep] החלטה: advisor (intent עזרה/עצה/סיכום)');
        return 'advisor';
    }

    // אם יש שאלה פתוחה או העמקה → investigator
    if (message.content && (
        message.content.includes('?') ||
        (emotionAnalysis.intent && emotionAnalysis.intent.includes('חקירה'))
    )) {
        console.log('[getConversationStep] החלטה: investigator (שאלה פתוחה/intent חקירה)');
        return 'investigator';
    }

    // ברירת מחדל: מעבר הדרגתי לפי שלב קודם
    if (currentStep === 'listener') {
        console.log('[getConversationStep] החלטה: investigator (ברירת מחדל אחרי listener)');
        return 'investigator';
    }
    if (currentStep === 'investigator') {
        console.log('[getConversationStep] החלטה: advisor (ברירת מחדל אחרי investigator)');
        return 'advisor';
    }
    console.log('[getConversationStep] החלטה: listener (ברירת מחדל)');
    return 'listener';
}


// ייצוא הפונקציה הראשית
export { getConversationStep };

