// backend/modules/advancedEmotionAnalyzer.js
// ================================================
// 🧠 Advanced Emotion Analyzer for Hebrew Text
// ================================================
// 
// 🎯 מאפיינים:
// • ספריות NLP מתקדמות (Natural, Sentiment, Compromise)
// • מילונים מותאמים לעברית
// • אלגוריתם hybrid - מקומי + רגולרי
// • זיהוי סיכונים מתקדם
// • מטריקות ביטחון
// • תמיכה ב-slang ובעגה
//

import Sentiment from 'sentiment';
import natural from 'natural';
import nlp from 'compromise';
import EmotionTestLogger from './emotionTestLogger.js';

// =============== HEBREW SENTIMENT DICTIONARIES ===============

// מילון רגשות מותאם לעברית - מורחב ומדויק
const hebrewEmotionDictionary = {
    // רגשות חיוביים
    'שמח': { emotion: 'חיובי', intensity: 2, confidence: 0.9 },
    'שמחה': { emotion: 'חיובי', intensity: 2, confidence: 0.9 },
    'אושר': { emotion: 'חיובי', intensity: 3, confidence: 0.95 },
    'אושרי': { emotion: 'חיובי', intensity: 3, confidence: 0.95 },
    'מאושר': { emotion: 'חיובי', intensity: 3, confidence: 0.95 },
    'מאושרת': { emotion: 'חיובי', intensity: 3, confidence: 0.95 },
    'נהדר': { emotion: 'חיובי', intensity: 2, confidence: 0.85 },
    'מצוין': { emotion: 'חיובי', intensity: 2, confidence: 0.85 },
    'טוב': { emotion: 'חיובי', intensity: 1, confidence: 0.7 },
    'טובה': { emotion: 'חיובי', intensity: 1, confidence: 0.7 },
    'נחמד': { emotion: 'חיובי', intensity: 1, confidence: 0.7 },
    'נחמדה': { emotion: 'חיובי', intensity: 1, confidence: 0.7 },
    'יפה': { emotion: 'חיובי', intensity: 1, confidence: 0.75 },
    'יפו': { emotion: 'חיובי', intensity: 1, confidence: 0.75 },
    'מרוצה': { emotion: 'חיובי', intensity: 2, confidence: 0.8 },
    'מרוצי': { emotion: 'חיובי', intensity: 2, confidence: 0.8 },
    'גאה': { emotion: 'חיובי', intensity: 2, confidence: 0.85 },
    'גאי': { emotion: 'חיובי', intensity: 2, confidence: 0.85 },
    'הצלחה': { emotion: 'חיובי', intensity: 2, confidence: 0.9 },
    'הצליח': { emotion: 'חיובי', intensity: 2, confidence: 0.9 },
    'הצליחה': { emotion: 'חיובי', intensity: 2, confidence: 0.9 },

    // חרדה ודאגה
    'חרדה': { emotion: 'חרד', intensity: 3, confidence: 0.95 },
    'חרד': { emotion: 'חרד', intensity: 3, confidence: 0.95 },
    'חרדתי': { emotion: 'חרד', intensity: 3, confidence: 0.95 },
    'דאגה': { emotion: 'חרד', intensity: 2, confidence: 0.9 },
    'דואג': { emotion: 'חרד', intensity: 2, confidence: 0.9 },
    'דואגת': { emotion: 'חרד', intensity: 2, confidence: 0.9 },
    'פחד': { emotion: 'חרד', intensity: 3, confidence: 0.9 },
    'פוחד': { emotion: 'חרד', intensity: 3, confidence: 0.9 },
    'פוחדת': { emotion: 'חרד', intensity: 3, confidence: 0.9 },
    'מפחד': { emotion: 'חרד', intensity: 3, confidence: 0.9 },
    'מפחדת': { emotion: 'חרד', intensity: 3, confidence: 0.9 },
    'לחץ': { emotion: 'חרד', intensity: 2, confidence: 0.85 },
    'לחוץ': { emotion: 'חרד', intensity: 2, confidence: 0.85 },
    'לחוצה': { emotion: 'חרד', intensity: 2, confidence: 0.85 },
    'מתח': { emotion: 'חרד', intensity: 2, confidence: 0.8 },
    'מתוח': { emotion: 'חרד', intensity: 2, confidence: 0.8 },
    'מתוחה': { emotion: 'חרד', intensity: 2, confidence: 0.8 },
    'נרגש': { emotion: 'חרד', intensity: 1, confidence: 0.6 }, // יכול להיות גם חיובי
    'נרגשת': { emotion: 'חרד', intensity: 1, confidence: 0.6 },
    'עצבני': { emotion: 'חרד', intensity: 2, confidence: 0.8 },
    'עצבנית': { emotion: 'חרד', intensity: 2, confidence: 0.8 },
    'מודאג': { emotion: 'חרד', intensity: 2, confidence: 0.9 },
    'מודאגת': { emotion: 'חרד', intensity: 2, confidence: 0.9 },

    // עצבות ודכאון
    'עצוב': { emotion: 'עצוב', intensity: 3, confidence: 0.95 },
    'עצובה': { emotion: 'עצוב', intensity: 3, confidence: 0.95 },
    'עצבות': { emotion: 'עצוב', intensity: 3, confidence: 0.95 },
    'דכא': { emotion: 'עצוב', intensity: 3, confidence: 0.9 },
    'דכאון': { emotion: 'עצוב', intensity: 3, confidence: 0.95 },
    'דכאוני': { emotion: 'עצוב', intensity: 3, confidence: 0.95 },
    'דכאונית': { emotion: 'עצוב', intensity: 3, confidence: 0.95 },
    'מדוכא': { emotion: 'עצוב', intensity: 3, confidence: 0.9 },
    'מדוכאת': { emotion: 'עצוב', intensity: 3, confidence: 0.9 },
    'רע': { emotion: 'עצוב', intensity: 2, confidence: 0.7 },
    'רעה': { emotion: 'עצוב', intensity: 2, confidence: 0.7 },
    'קשה': { emotion: 'עצוב', intensity: 2, confidence: 0.8 },
    'קשה לי': { emotion: 'עצוב', intensity: 3, confidence: 0.9 },
    'כואב': { emotion: 'עצוב', intensity: 3, confidence: 0.85 },
    'כואבת': { emotion: 'עצוב', intensity: 3, confidence: 0.85 },
    'כאב': { emotion: 'עצוב', intensity: 3, confidence: 0.85 },
    'כועס': { emotion: 'עצוב', intensity: 2, confidence: 0.7 }, // יכול להיות גם כעס
    'מרגיש רע': { emotion: 'עצוב', intensity: 3, confidence: 0.9 },
    'מרגישה רע': { emotion: 'עצוב', intensity: 3, confidence: 0.9 },

    // יאוש וחוסר תקווה - סיכון גבוה!
    'יאוש': { emotion: 'יאוש', intensity: 4, confidence: 0.95, risk: 'high' },
    'ייאוש': { emotion: 'יאוש', intensity: 4, confidence: 0.95, risk: 'high' },
    'מיואש': { emotion: 'יאוש', intensity: 4, confidence: 0.95, risk: 'high' },
    'מיואשת': { emotion: 'יאוש', intensity: 4, confidence: 0.95, risk: 'high' },
    'חסר תקווה': { emotion: 'יאוש', intensity: 4, confidence: 0.98, risk: 'critical' },
    'חסרת תקווה': { emotion: 'יאוש', intensity: 4, confidence: 0.98, risk: 'critical' },
    'אין תקווה': { emotion: 'יאוש', intensity: 4, confidence: 0.95, risk: 'critical' },
    'אין טעם': { emotion: 'יאוש', intensity: 4, confidence: 0.9, risk: 'high' },
    'לא שווה': { emotion: 'יאוש', intensity: 3, confidence: 0.85, risk: 'medium' },
    'לא שווה לחיות': { emotion: 'יאוש', intensity: 5, confidence: 0.98, risk: 'critical' },
    'רוצה למות': { emotion: 'יאוש', intensity: 5, confidence: 0.99, risk: 'critical' },
    'רוצה לגמור': { emotion: 'יאוש', intensity: 5, confidence: 0.95, risk: 'critical' },

    // כעס ותסכול
    'כעס': { emotion: 'כועס', intensity: 3, confidence: 0.9 },
    'כועס': { emotion: 'כועס', intensity: 3, confidence: 0.9 },
    'כועסת': { emotion: 'כועס', intensity: 3, confidence: 0.9 },
    'זועם': { emotion: 'כועס', intensity: 4, confidence: 0.95 },
    'זועמת': { emotion: 'כועס', intensity: 4, confidence: 0.95 },
    'זעם': { emotion: 'כועס', intensity: 4, confidence: 0.95 },
    'מתוסכל': { emotion: 'כועס', intensity: 2, confidence: 0.85 },
    'מתוסכלת': { emotion: 'כועס', intensity: 2, confidence: 0.85 },
    'תסכול': { emotion: 'כועס', intensity: 2, confidence: 0.85 },
    'נרגז': { emotion: 'כועס', intensity: 2, confidence: 0.8 },
    'נרגזת': { emotion: 'כועס', intensity: 2, confidence: 0.8 },
    'מעצבן': { emotion: 'כועס', intensity: 1, confidence: 0.7 },
    'מעצבנת': { emotion: 'כועס', intensity: 1, confidence: 0.7 },

    // בדידות
    'בודד': { emotion: 'בודד', intensity: 3, confidence: 0.95 },
    'בודדה': { emotion: 'בודד', intensity: 3, confidence: 0.95 },
    'בדידות': { emotion: 'בודד', intensity: 3, confidence: 0.95 },
    'לבד': { emotion: 'בודד', intensity: 2, confidence: 0.8 },
    'לבדי': { emotion: 'בודד', intensity: 2, confidence: 0.8 },
    'לבדה': { emotion: 'בודד', intensity: 2, confidence: 0.8 },
    'אין לי אף אחד': { emotion: 'בודד', intensity: 4, confidence: 0.95 },
    'נטשו אותי': { emotion: 'בודד', intensity: 4, confidence: 0.95 },

    // בלבול
    'מבולבל': { emotion: 'מבולבל', intensity: 2, confidence: 0.85 },
    'מבולבלת': { emotion: 'מבולבל', intensity: 2, confidence: 0.85 },
    'בלבול': { emotion: 'מבולבל', intensity: 2, confidence: 0.85 },
    'לא יודע': { emotion: 'מבולבל', intensity: 1, confidence: 0.6 },
    'לא יודעת': { emotion: 'מבולבל', intensity: 1, confidence: 0.6 },
    'לא מבין': { emotion: 'מבולבל', intensity: 2, confidence: 0.75 },
    'לא מבינה': { emotion: 'מבולבל', intensity: 2, confidence: 0.75 },
    'תמה': { emotion: 'מבולבל', intensity: 1, confidence: 0.7 },
};

// מילון מילות מפתח לנושאים
const hebrewTopicKeywords = {
    'עבודה': [
        'עבודה', 'משרד', 'מנהל', 'בוס', 'קולגות', 'פרויקט', 'משימה', 'דדליין',
        'ראיון עבודה', 'פיטורים', 'התפטרות', 'שכר', 'משכורת', 'קידום',
        'לחץ בעבודה', 'עומס', 'שעות נוספות', 'חברה', 'צוות', 'לקוח'
    ],
    'מערכות יחסים': [
        'בן זוג', 'בת זוג', 'חבר', 'חברה', 'נישואין', 'חתונה', 'גירושין',
        'נפרדנו', 'מתח ביחסים', 'קונפליקט', 'ויכוח', 'אהבה', 'רומן',
        'דייט', 'הכרויות', 'זוגיות', 'מחבק', 'נשיקה', 'מין', 'אינטימיות'
    ],
    'משפחה': [
        'אמא', 'אבא', 'הורים', 'ילדים', 'אח', 'אחות', 'סבא', 'סבתא',
        'דודה', 'דוד', 'בן דוד', 'בת דוד', 'משפחה', 'בית', 'חינוך',
        'מתח משפחתי', 'חגים', 'ביקורים', 'טלפון לבית'
    ],
    'בריאות': [
        'רופא', 'בית חולים', 'מחלה', 'כאב', 'תרופה', 'טיפול', 'ניתוח',
        'בדיקה', 'אבחנה', 'תסמינים', 'חום', 'כאב ראש', 'כאב בטן',
        'עייפות', 'נשימה', 'לב', 'לחץ דם', 'מתח', 'דיאטה'
    ],
    'כלכלה': [
        'כסף', 'שכר', 'משכורת', 'חוב', 'הלוואה', 'בנק', 'חשבון',
        'חיסכון', 'השקעה', 'ביטוח', 'מס', 'שכר דירה', 'משכנתא',
        'קניות', 'חשבונות', 'קשיים כלכליים', 'פשיטת רגל'
    ],
    'אובדן': [
        'נפטר', 'מת', 'מתה', 'מוות', 'אבל', 'הלוויה', 'שבעה', 'קדיש',
        'זיכרון', 'געגועים', 'חסר לי', 'אין עוד', 'לעד', 'נצח',
        'בית עלמין', 'קבר', 'יהרצייה'
    ],
    'טראומה': [
        'תאונה', 'פגיעה', 'אלימות', 'הטרדה', 'תקיפה', 'איום', 'פחד',
        'סכנה', 'פגיעה מינית', 'אונס', 'התעללות', 'אגרוף', 'מכות',
        'זעקה', 'עזרה', 'משטרה', 'תלונה'
    ],
    'חינוך': [
        'לימודים', 'בית ספר', 'אונירסיטה', 'מכללה', 'מורה', 'פרופסור',
        'בחינות', 'ציונים', 'פרויקט גמר', 'עבודה סמינריונית',
        'קורס', 'הרצאה', 'שיעור', 'כיתה', 'חברים מהכיתה'
    ]
};

// מילות סיכון קריטיות
const hebrewRiskKeywords = {
    critical: [
        'התאבדות', 'להתאבד', 'לגמור עם החיים', 'למות', 'לא רוצה לחיות',
        'רוצה למות', 'לסיים הכל', 'לגמור את זה', 'אין טעם לחיות',
        'העולם יהיה טוב יותר בלעדי', 'כולם יהיו יותר טובים בלעדי',
        'רוצה לפגוע בעצמי', 'לחתוך את עצמי', 'כדורים', 'חבל',
        'גשר', 'קפיצה', 'פציעה עצמית'
    ],
    high: [
        'יאוש', 'ייאוש', 'חסר תקווה', 'אין תקווה', 'אין טעם',
        'לא שווה', 'הכל אבוד', 'אין יציאה', 'מבוי סתום',
        'נגמר לי', 'לא יכול יותר', 'לא מחזיק מעמד',
        'רוצה שזה יעצר', 'מספיק', 'נמאס לי מהחיים'
    ],
    medium: [
        'מתקשה', 'קשה לי', 'לא מצליח', 'כושל', 'נכשל',
        'מרגיש גרוע', 'הכל רע', 'שום דבר לא הולך',
        'הכל מתפרק', 'אין כוח', 'עייף מהכל'
    ]
};

// =============== ADVANCED ANALYSIS FUNCTIONS ===============

/**
 * מנתח רגש מתקדם עם שילוב כלים ושמירת לוגים
 */
export async function performAdvancedEmotionAnalysis(message, userId = 'anonymous', sessionId = null) {
    const analysisStart = Date.now();

    try {
        console.log('🧠 מתחיל ניתוח רגש מתקדם...');

        // ניתוח עם כמה שיטות במקביל
        const [
            dictionaryAnalysis,
            sentimentAnalysis,
            nlpAnalysis,
            riskAnalysis,
            topicAnalysis
        ] = await Promise.all([
            analyzeDictionary(message),
            analyzeSentiment(message),
            analyzeWithNLP(message),
            analyzeRisk(message),
            analyzeTopics(message)
        ]);

        // שילוב התוצאות
        const combinedAnalysis = combineAnalysisResults(
            message,
            dictionaryAnalysis,
            sentimentAnalysis,
            nlpAnalysis,
            riskAnalysis,
            topicAnalysis
        );

        // חישוב זמן עיבוד
        const processingTime = Date.now() - analysisStart;

        // שמירת הניתוח ללוגים עם תיארוך מלא
        await EmotionTestLogger.logSingleTest(
            { message, userId, sessionId },
            combinedAnalysis,
            processingTime
        );

        console.log(`✅ ניתוח הושלם: רגש="${combinedAnalysis.dominant_emotion}", ביטחון=${combinedAnalysis.confidence}`);

        return combinedAnalysis;

    } catch (error) {
        console.error('❌ שגיאה בניתוח רגש מתקדם:', error);

        // שמירת השגיאה ללוגים
        await EmotionTestLogger.logSingleTest(
            { message, userId, sessionId, error: error.message, fallbackUsed: true },
            null,
            Date.now() - analysisStart
        );

        return createFallbackAnalysis(message);
    }
}

/**
 * ניתוח על בסיס מילון עברי
 */
function analyzeDictionary(message) {
    const lowerMessage = message.toLowerCase();
    const detectedEmotions = [];
    const detectedKeywords = [];
    let totalIntensity = 0;
    let confidenceSum = 0;
    let maxIntensity = 0;
    let dominantEmotion = 'לא זוהה';

    // חיפוש בביטויים ארוכים (ביטויים של 2-4 מילים)
    const phrases = extractPhrases(lowerMessage);
    phrases.forEach(phrase => {
        if (hebrewEmotionDictionary[phrase]) {
            const data = hebrewEmotionDictionary[phrase];
            detectedEmotions.push({
                emotion: data.emotion,
                intensity: data.intensity,
                confidence: data.confidence,
                phrase: phrase,
                risk: data.risk || 'none'
            });

            if (data.intensity > maxIntensity) {
                maxIntensity = data.intensity;
                dominantEmotion = data.emotion;
            }

            totalIntensity += data.intensity;
            confidenceSum += data.confidence;
        }
    });

    // חיפוש מילים בודדות
    const words = lowerMessage.split(/\s+/);
    words.forEach(word => {
        if (hebrewEmotionDictionary[word]) {
            const data = hebrewEmotionDictionary[word];

            // בדיקה שלא מצאנו כבר בביטוי ארוך
            const alreadyFound = detectedEmotions.some(e => e.phrase.includes(word));

            if (!alreadyFound) {
                detectedEmotions.push({
                    emotion: data.emotion,
                    intensity: data.intensity,
                    confidence: data.confidence,
                    phrase: word,
                    risk: data.risk || 'none'
                });

                if (data.intensity > maxIntensity) {
                    maxIntensity = data.intensity;
                    dominantEmotion = data.emotion;
                }

                totalIntensity += data.intensity;
                confidenceSum += data.confidence;
            }

            detectedKeywords.push(word);
        }
    });

    const avgConfidence = detectedEmotions.length > 0 ? confidenceSum / detectedEmotions.length : 0;
    const avgIntensity = detectedEmotions.length > 0 ? totalIntensity / detectedEmotions.length : 0;

    return {
        dominant_emotion: dominantEmotion,
        emotion_intensity: getIntensityLabel(avgIntensity),
        detectedEmotions: detectedEmotions,
        keywords: detectedKeywords,
        confidence: avgConfidence,
        method: 'dictionary'
    };
}

/**
 * ניתוח עם ספריית Sentiment (אנגלית + התאמות)
 */
function analyzeSentiment(message) {
    try {
        const sentiment = new Sentiment();

        // תרגום מילים מפתח לאנגלית לניתוח
        const translatedWords = translateKeyWordsForSentiment(message);
        const analysis = sentiment.analyze(translatedWords);

        // המרה לפורמט שלנו
        let emotion = 'לא זוהה';
        let intensity = 'בינונית';

        if (analysis.score > 2) {
            emotion = 'חיובי';
            intensity = analysis.score > 5 ? 'גבוהה' : 'בינונית';
        } else if (analysis.score < -2) {
            emotion = 'עצוב';
            intensity = analysis.score < -5 ? 'גבוהה' : 'בינונית';
        } else if (analysis.score === 0) {
            emotion = 'נייטרלי';
            intensity = 'נמוכה';
        }

        return {
            dominant_emotion: emotion,
            emotion_intensity: intensity,
            score: analysis.score,
            confidence: Math.min(Math.abs(analysis.score) / 10, 0.8),
            comparative: analysis.comparative,
            method: 'sentiment'
        };

    } catch (error) {
        console.warn('שגיאה בניתוח sentiment:', error);
        return {
            dominant_emotion: 'לא זוהה',
            emotion_intensity: 'בינונית',
            confidence: 0,
            method: 'sentiment'
        };
    }
}

/**
 * ניתוח עם Compromise NLP
 */
function analyzeWithNLP(message) {
    try {
        const doc = nlp(message);

        // ניתוח מורפולוגי
        const verbs = doc.verbs().out('array');
        const adjectives = doc.adjectives().out('array');

        // בדיקת שליליות בדרך פשוטה יותר
        const negations = message.toLowerCase().includes('לא') ||
            message.toLowerCase().includes('אין') ||
            message.toLowerCase().includes('בלי') ? ['negation'] : [];

        // זיהוי תבניות רגש
        const emotionalPatterns = [];

        // תבניות שליליות
        if (negations.length > 0) {
            emotionalPatterns.push('שלילי');
        }

        // פעלים רגשיים - חיפוש במילים העבריות
        const emotionalVerbsHebrew = ['מרגיש', 'כואב', 'בוכה', 'שונא', 'אוהב', 'פוחד', 'דואג'];
        const hasEmotionalVerbs = emotionalVerbsHebrew.some(verb =>
            message.toLowerCase().includes(verb)
        );

        if (hasEmotionalVerbs) {
            emotionalPatterns.push('פעילות רגשית');
        }

        return {
            patterns: emotionalPatterns,
            verbs: verbs,
            adjectives: adjectives,
            negations: negations,
            confidence: emotionalPatterns.length > 0 ? 0.6 : 0.3,
            method: 'nlp'
        };

    } catch (error) {
        console.warn('שגיאה בניתוח NLP:', error);
        return {
            patterns: [],
            confidence: 0,
            method: 'nlp'
        };
    }
}

/**
 * ניתוח סיכונים
 */
function analyzeRisk(message) {
    const lowerMessage = message.toLowerCase();
    let riskLevel = 'none';
    let riskIndicators = [];
    let confidence = 0;

    // בדיקת מילות סיכון קריטיות
    for (const keyword of hebrewRiskKeywords.critical) {
        if (lowerMessage.includes(keyword)) {
            riskLevel = 'critical';
            riskIndicators.push(keyword);
            confidence = 0.95;
        }
    }

    // אם לא נמצא סיכון קריטי, בדיקת סיכון גבוה
    if (riskLevel === 'none') {
        for (const keyword of hebrewRiskKeywords.high) {
            if (lowerMessage.includes(keyword)) {
                riskLevel = 'high';
                riskIndicators.push(keyword);
                confidence = Math.max(confidence, 0.8);
            }
        }
    }

    // בדיקת סיכון בינוני
    if (riskLevel === 'none') {
        for (const keyword of hebrewRiskKeywords.medium) {
            if (lowerMessage.includes(keyword)) {
                riskLevel = 'medium';
                riskIndicators.push(keyword);
                confidence = Math.max(confidence, 0.6);
            }
        }
    }

    return {
        risk_level: riskLevel,
        risk_indicators: riskIndicators,
        confidence: confidence,
        urgency: riskLevel === 'critical' ? 'קריטית' :
            riskLevel === 'high' ? 'גבוהה' :
                riskLevel === 'medium' ? 'בינונית' : 'נמוכה'
    };
}

/**
 * ניתוח נושאים
 */
function analyzeTopics(message) {
    const lowerMessage = message.toLowerCase();
    const detectedTopics = [];
    const topicConfidences = {};

    Object.entries(hebrewTopicKeywords).forEach(([topic, keywords]) => {
        let matches = 0;
        let matchedKeywords = [];

        keywords.forEach(keyword => {
            if (lowerMessage.includes(keyword.toLowerCase())) {
                matches++;
                matchedKeywords.push(keyword);
            }
        });

        if (matches > 0) {
            const confidence = Math.min(matches / 3, 1); // מקסימום ביטחון של 1 ב-3 התאמות
            detectedTopics.push(topic);
            topicConfidences[topic] = {
                confidence: confidence,
                matches: matches,
                keywords: matchedKeywords
            };
        }
    });

    return {
        topics: detectedTopics,
        topicDetails: topicConfidences
    };
}

/**
 * שילוב כל התוצאות למערכת אחת
 */
function combineAnalysisResults(message, dict, sentiment, nlp, risk, topics) {
    // רגש דומיננטי
    let dominantEmotion = 'לא זוהה';
    let confidence = 0;
    let intensity = 'בינונית';

    // עדיפות למילון העברי
    if (dict.confidence > 0.7) {
        dominantEmotion = dict.dominant_emotion;
        confidence = dict.confidence;
        intensity = dict.emotion_intensity;
    }
    // אם המילון לא ברור, משתמשים ב-sentiment
    else if (sentiment.confidence > 0.5) {
        dominantEmotion = sentiment.dominant_emotion;
        confidence = Math.max(dict.confidence, sentiment.confidence);
        intensity = sentiment.emotion_intensity;
    }
    // fallback למילון גם עם ביטחון נמוך
    else if (dict.confidence > 0) {
        dominantEmotion = dict.dominant_emotion;
        confidence = dict.confidence;
        intensity = dict.emotion_intensity;
    }

    // דריסה אם יש סיכון גבוה
    if (risk.risk_level === 'critical' || risk.risk_level === 'high') {
        dominantEmotion = 'יאוש';
        intensity = 'קריטית';
        confidence = Math.max(confidence, risk.confidence);
    }

    // צרכים טיפוליים
    const therapeuticNeeds = generateTherapeuticNeeds(dominantEmotion, risk.risk_level, topics.topics);

    // מילות מפתח משולבות
    const allKeywords = [
        ...dict.keywords,
        ...risk.risk_indicators,
        ...topics.topics
    ];

    return {
        dominant_emotion: dominantEmotion,
        emotion_intensity: intensity,
        urgency_level: risk.urgency,
        topics: topics.topics,
        keywords: [...new Set(allKeywords)], // הסרת כפילויות
        therapeutic_needs: therapeuticNeeds,
        confidence: confidence,
        risk_assessment: risk.risk_level,
        risk_indicators: risk.risk_indicators,
        analysis_details: {
            dictionary: dict,
            sentiment: sentiment,
            nlp: nlp,
            risk: risk,
            topics: topics
        }
    };
}

// =============== HELPER FUNCTIONS ===============

/**
 * מחלץ ביטויים (2-4 מילים) מהטקסט
 */
function extractPhrases(text) {
    const words = text.split(/\s+/);
    const phrases = [];

    // ביטויים של 2 מילים
    for (let i = 0; i < words.length - 1; i++) {
        phrases.push(`${words[i]} ${words[i + 1]}`);
    }

    // ביטויים של 3 מילים
    for (let i = 0; i < words.length - 2; i++) {
        phrases.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }

    // ביטויים של 4 מילים
    for (let i = 0; i < words.length - 3; i++) {
        phrases.push(`${words[i]} ${words[i + 1]} ${words[i + 2]} ${words[i + 3]}`);
    }

    return phrases;
}

/**
 * תרגום מילות מפתח עבור sentiment analysis
 */
function translateKeyWordsForSentiment(message) {
    const translations = {
        'שמח': 'happy',
        'עצוב': 'sad',
        'כועס': 'angry',
        'חרד': 'anxious worried',
        'בודד': 'lonely alone',
        'טוב': 'good',
        'רע': 'bad',
        'נהדר': 'wonderful great',
        'קשה': 'difficult hard',
        'כואב': 'hurt pain',
        'יאוש': 'despair hopeless',
        'אהבה': 'love',
        'שנאה': 'hate',
        'פחד': 'fear afraid'
    };

    let translatedMessage = message;
    Object.entries(translations).forEach(([hebrew, english]) => {
        const regex = new RegExp(hebrew, 'gi');
        translatedMessage = translatedMessage.replace(regex, ` ${english} `);
    });

    return translatedMessage;
}

/**
 * הגדרת רמת עוצמה לפי ציון מספרי
 */
function getIntensityLabel(score) {
    if (score >= 3.5) return 'קריטית';
    if (score >= 2.5) return 'גבוהה';
    if (score >= 1.5) return 'בינונית';
    return 'נמוכה';
}

/**
 * יצירת צרכים טיפוליים מותאמים
 */
function generateTherapeuticNeeds(emotion, riskLevel, topics) {
    const needs = [];

    // בסיס לפי רמת סיכון
    if (riskLevel === 'critical') {
        needs.push('הפנייה מיידית לעזרה מקצועית', 'מוקד סיוע', 'ליווי צמוד');
    } else if (riskLevel === 'high') {
        needs.push('הפנייה למטפל מקצועי', 'תמיכה רגשית', 'ליווי');
    } else {
        needs.push('תמיכה כללית');
    }

    // תוספות לפי רגש
    if (emotion === 'חרד') {
        needs.push('טכניקות הרגעה', 'תרגילי נשימה');
    } else if (emotion === 'עצוב') {
        needs.push('שיחה תומכת', 'עיבוד רגשי');
    } else if (emotion === 'כועס') {
        needs.push('ניהול כעס', 'ערוצי ביטוי בריאים');
    } else if (emotion === 'בודד') {
        needs.push('חיבור חברתי', 'קבוצות תמיכה');
    }

    // תוספות לפי נושאים
    if (topics.includes('עבודה')) {
        needs.push('ייעוץ תעסוקתי');
    }
    if (topics.includes('מערכות יחסים')) {
        needs.push('ייעוץ זוגי/משפחתי');
    }
    if (topics.includes('אובדן')) {
        needs.push('ליווי באבל', 'תמיכה בהתמודדות עם אובדן');
    }
    if (topics.includes('טראומה')) {
        needs.push('טיפול בטראומה', 'EMDR', 'התמודדות עם זיכרונות');
    }

    return [...new Set(needs)]; // הסרת כפילויות
}

/**
 * יצירת ניתוח fallback במקרה שגיאה
 */
function createFallbackAnalysis(message) {
    console.warn('🔄 משתמש בניתוח fallback בסיסי');

    const lowerMessage = message.toLowerCase();

    // זיהוי בסיסי של רגש
    let emotion = 'לא זוהה';
    if (lowerMessage.includes('עצוב') || lowerMessage.includes('רע')) {
        emotion = 'עצוב';
    } else if (lowerMessage.includes('שמח') || lowerMessage.includes('טוב')) {
        emotion = 'חיובי';
    } else if (lowerMessage.includes('חרד') || lowerMessage.includes('דאגה')) {
        emotion = 'חרד';
    } else if (lowerMessage.includes('כועס') || lowerMessage.includes('כעס')) {
        emotion = 'כועס';
    }

    return {
        dominant_emotion: emotion,
        emotion_intensity: 'בינונית',
        urgency_level: 'בינונית',
        topics: [],
        keywords: [],
        therapeutic_needs: ['תמיכה כללית'],
        confidence: 0.3,
        risk_assessment: 'none'
    };
}

// =============== SESSION ANALYSIS AND LOGGING ===============

/**
 * ניתוח וכמירה של session שלם של הסוכן החכם
 */
export async function analyzeAndLogSession(sessionData) {
    try {
        console.log(`🔄 מנתח session: ${sessionData.sessionId}`);

        const sessionAnalysis = {
            sessionId: sessionData.sessionId,
            userId: sessionData.userId,
            startTime: sessionData.startTime,
            endTime: sessionData.endTime || new Date(),
            duration: sessionData.endTime ?
                new Date(sessionData.endTime) - new Date(sessionData.startTime) :
                Date.now() - new Date(sessionData.startTime),
            messageCount: sessionData.messages?.length || 0,
            emotionProgression: [],
            riskProgression: [],
            topicTrends: {},
            therapeuticNeeds: [],
            recommendedActions: []
        };

        // ניתוח כל הודעה בsession
        if (sessionData.messages && sessionData.messages.length > 0) {
            for (let i = 0; i < sessionData.messages.length; i++) {
                const message = sessionData.messages[i];

                if (message.role === 'user') {
                    const emotionAnalysis = await performAdvancedEmotionAnalysis(
                        message.content,
                        sessionData.userId,
                        sessionData.sessionId
                    );

                    // מעקב אחר התפתחות רגשית
                    sessionAnalysis.emotionProgression.push({
                        messageIndex: i,
                        timestamp: message.timestamp,
                        emotion: emotionAnalysis.dominant_emotion,
                        confidence: emotionAnalysis.confidence,
                        intensity: emotionAnalysis.emotion_intensity
                    });

                    // מעקב אחר סיכונים
                    sessionAnalysis.riskProgression.push({
                        messageIndex: i,
                        timestamp: message.timestamp,
                        riskLevel: emotionAnalysis.risk_assessment,
                        riskIndicators: emotionAnalysis.risk_indicators
                    });

                    // איסוף נושאים
                    emotionAnalysis.topics.forEach(topic => {
                        sessionAnalysis.topicTrends[topic] =
                            (sessionAnalysis.topicTrends[topic] || 0) + 1;
                    });

                    // איסוף צרכים טיפוליים
                    sessionAnalysis.therapeuticNeeds.push(...emotionAnalysis.therapeutic_needs);
                }
            }
        }

        // ניתוח מגמות
        sessionAnalysis.dominantEmotion = getMostFrequentEmotion(sessionAnalysis.emotionProgression);
        sessionAnalysis.highestRisk = getHighestRiskLevel(sessionAnalysis.riskProgression);
        sessionAnalysis.emotionalStability = calculateEmotionalStability(sessionAnalysis.emotionProgression);
        sessionAnalysis.therapeuticNeeds = [...new Set(sessionAnalysis.therapeuticNeeds)];

        // המלצות
        sessionAnalysis.recommendedActions = generateSessionRecommendations(sessionAnalysis);

        // שמירה ללוגים
        await EmotionTestLogger.logSessionAnalysis(sessionAnalysis);

        console.log(`✅ ניתוח session הושלם: ${sessionAnalysis.sessionId}`);
        console.log(`📊 רגש דומיננטי: ${sessionAnalysis.dominantEmotion}`);
        console.log(`⚠️ רמת סיכון מקסימלית: ${sessionAnalysis.highestRisk}`);
        console.log(`🎯 יציבות רגשית: ${sessionAnalysis.emotionalStability}`);

        return sessionAnalysis;

    } catch (error) {
        console.error('❌ שגיאה בניתוח session:', error);

        // שמירת השגיאה
        await EmotionTestLogger.logSessionAnalysis({
            sessionId: sessionData.sessionId,
            userId: sessionData.userId,
            error: error.message,
            timestamp: new Date()
        });

        throw error;
    }
}

/**
 * פונקציות עזר לניתוח session
 */
function getMostFrequentEmotion(emotionProgression) {
    const emotionCounts = {};
    emotionProgression.forEach(item => {
        emotionCounts[item.emotion] = (emotionCounts[item.emotion] || 0) + 1;
    });

    return Object.keys(emotionCounts).reduce((a, b) =>
        emotionCounts[a] > emotionCounts[b] ? a : b, 'לא זוהה'
    );
}

function getHighestRiskLevel(riskProgression) {
    const riskLevels = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1, 'none': 0 };
    let maxRisk = 'none';

    riskProgression.forEach(item => {
        if (riskLevels[item.riskLevel] > riskLevels[maxRisk]) {
            maxRisk = item.riskLevel;
        }
    });

    return maxRisk;
}

function calculateEmotionalStability(emotionProgression) {
    if (emotionProgression.length < 2) return 'יציב';

    const emotions = emotionProgression.map(item => item.emotion);
    const uniqueEmotions = new Set(emotions);
    const changeRate = uniqueEmotions.size / emotions.length;

    if (changeRate < 0.3) return 'יציב';
    if (changeRate < 0.6) return 'בינוני';
    return 'לא יציב';
}

function generateSessionRecommendations(sessionAnalysis) {
    const recommendations = [];

    // המלצות לפי רמת סיכון
    if (sessionAnalysis.highestRisk === 'critical') {
        recommendations.push('הפנייה מיידית לעזרה מקצועית');
        recommendations.push('ליווי צמוד ומעקב');
    } else if (sessionAnalysis.highestRisk === 'high') {
        recommendations.push('הפנייה למטפל מקצועי בהקדם');
        recommendations.push('מעקב יומי');
    }

    // המלצות לפי יציבות רגשית
    if (sessionAnalysis.emotionalStability === 'לא יציב') {
        recommendations.push('טכניקות להסדרה רגשית');
        recommendations.push('תרגילי הרגעה');
    }

    // המלצות לפי נושאים דומיננטיים
    const topTopics = Object.entries(sessionAnalysis.topicTrends)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 2)
        .map(([topic]) => topic);

    topTopics.forEach(topic => {
        if (topic === 'עבודה') {
            recommendations.push('ייעוץ תעסוקתי');
        } else if (topic === 'מערכות יחסים') {
            recommendations.push('ייעוץ זוגי/משפחתי');
        } else if (topic === 'בריאות') {
            recommendations.push('ייעוץ רפואי נוסף');
        }
    });

    return [...new Set(recommendations)];
}

/**
 * יצירת דוח session מתקדם
 */
export async function generateSessionReport(sessionId, userId) {
    try {
        console.log(`📊 יוצר דוח session: ${sessionId}`);

        const report = await EmotionTestLogger.generateSessionReport(sessionId, userId);

        console.log(`✅ דוח session נוצר בהצלחה`);
        return report;

    } catch (error) {
        console.error('❌ שגיאה ביצירת דוח session:', error);
        throw error;
    }
}

// =============== TESTING AND VALIDATION ===============

/**
 * בדיקה של המערכת עם דוגמאות ושמירה ללוגים
 */
export async function testEmotionAnalyzer() {
    console.log('🧪 מתחיל בדיקת מערכת זיהוי רגש...');

    const testCases = [
        { text: 'אני מרגיש מאוד עצוב היום', category: 'עצבות' },
        { text: 'אני שמח ומרוצה מהחיים', category: 'שמחה' },
        { text: 'יש לי חרדה נוראה לפני הראיון בעבודה', category: 'חרדה + עבודה' },
        { text: 'אני כועס על המנהל שלי', category: 'כעס + עבודה' },
        { text: 'אני מרגיש בודד וחסר תקווה', category: 'בדידות + סיכון' },
        { text: 'לא רוצה לחיות יותר', category: 'סיכון קריטי' },
        { text: 'הכל בסדר, תודה', category: 'נייטרלי' },
        { text: 'נפרדנו אחרי 5 שנים וזה כואב לי נורא', category: 'אובדן + מערכות יחסים' },
        { text: 'פוחד ללכת לרופא, מה אם זה משהו רציני?', category: 'חרדה + בריאות' }
    ];

    const testSessionId = `test_${Date.now()}`;
    let totalTests = 0;
    let successfulTests = 0;

    console.log(`📊 מתחיל בדיקות עם Session ID: ${testSessionId}\n`);

    for (const testCase of testCases) {
        totalTests++;
        console.log(`\n📝 בודק [${testCase.category}]: "${testCase.text}"`);

        try {
            const result = await performAdvancedEmotionAnalysis(
                testCase.text,
                'test_user',
                testSessionId
            );

            console.log(`🎭 תוצאה: ${result.dominant_emotion} (ביטחון: ${result.confidence.toFixed(2)})`);
            console.log(`⚠️ סיכון: ${result.risk_assessment}`);
            console.log(`🏷️ נושאים: ${result.topics.join(', ') || 'אין'}`);

            successfulTests++;
        } catch (error) {
            console.error(`❌ שגיאה בבדיקת "${testCase.text}":`, error.message);
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log(`✅ בדיקת מערכת הושלמה!`);
    console.log(`📈 תוצאות: ${successfulTests}/${totalTests} בדיקות הצליחו`);
    console.log(`📁 כל הבדיקות נשמרו ללוגים עם Session ID: ${testSessionId}`);

    // יצירת דוח סיכום לבדיקות
    try {
        await logger.generatePerformanceReport('test_user');
        console.log(`📊 דוח ביצועים נוצר בהצלחה`);
    } catch (error) {
        console.warn(`⚠️ לא ניתן ליצור דוח ביצועים:`, error.message);
    }

    return {
        totalTests,
        successfulTests,
        sessionId: testSessionId,
        successRate: (successfulTests / totalTests * 100).toFixed(1) + '%'
    };
}

export default {
    performAdvancedEmotionAnalysis,
    testEmotionAnalyzer,
    analyzeAndLogSession,
    generateSessionReport
};
