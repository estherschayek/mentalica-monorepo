import AgentFlow from '../models/AgentFlow.js';
import { generateChatSummary } from '../services/summaryService.js';
import { ensureMongooseConnection } from '../modules/mongooseConnect.js';

const buildFullPrompt = (data, matchedRule, flowName) => {
    let instructions = matchedRule ?
        `### אסטרטגיה (${matchedRule.emotionPattern})\n* סגנון: ${matchedRule.agentType}\n* כיוון: ${matchedRule.agentResponse}` :
        `### הנחיה כללית\nפעל כפסיכולוג בגישת ${flowName}. זיהיתי רגש של "${data.emotionPattern}" - אנא התאם את המענה לרגש זה.`;
    return `
You are "AIME", an expert clinical AI psychologist.

${instructions}

### 🧠 תמונת מצב עדכנית (Real-time Summary)
${data.summaryText}

### 🗣️ זיכרון קצר טווח
(הודעות אחרונות ממש - אל תשאל עליהן שוב!)
${data.recentHistoryText}

### 🎯 המשימה הנוכחית
המשתמש כתב: "${data.userAnswer}"
המטרה שלך: לקדם את השיחה.
`;
};
// --- הפונקציה הראשית ---
export const generateFullPromptFromData = async (req, res) => {
    try {
        await ensureMongooseConnection();
        const { flowRouteName, clientData } = req.body;

        // 1. יצירת סיכום בזמן אמת
        console.log("⏳ מייצר סיכום בזמן אמת...");
        const freshSummary = await generateChatSummary(
            clientData.messages || [],
            clientData.oldSummary || ""
        );
        console.log("✅ סיכום התקבל:", JSON.stringify(freshSummary, null, 2));

        let detectedEmotion = "כללי";

        // עדיפות 1: האם הלקוח שלח רגש ספציפי?
        if (clientData.emotionPattern && clientData.emotionPattern !== "כללי") {
            detectedEmotion = clientData.emotionPattern;
            console.log(`🎯 רגש נבחר (מהלקוח): "${detectedEmotion}"`);
        }
        // עדיפות 2: אם הלקוח לא ידע, ניקח מה שה-AI בשרת זיהה
        else if (freshSummary && typeof freshSummary === 'object' && freshSummary.dominantEmotion) {
            detectedEmotion = freshSummary.dominantEmotion;
            console.log(`🤖 רגש נבחר (מה-AI): "${detectedEmotion}"`);
        }
        console.log("🔍 רגש מזוהה:", detectedEmotion);

        // --- התיקון הקריטי: טיפול בסיכום אם הוא אובייקט ---
        let summaryForPrompt = "";
        if (freshSummary && typeof freshSummary === 'object') {
            summaryForPrompt = `
            * נושא מרכזי: ${freshSummary.mainTopic || 'לא זוהה'}
            * רגש דומיננטי: ${freshSummary.dominantEmotion || 'לא זוהה'}
            * סיכום מילולי: ${freshSummary.text || ''}
            `.trim();
        } else {
            // גיבוי למקרה שמשהו השתבש והגיע טקסט רגיל
            summaryForPrompt = String(freshSummary);
        }
        // ----------------------------------------------------

        // 2. הכנת הנתונים לפרומפט
        const promptData = {
            summaryText: summaryForPrompt || "לא ניתן היה ליצור סיכום.",
            recentHistoryText: clientData.recentHistoryText,
            userAnswer: clientData.userAnswer,
            emotionPattern: detectedEmotion
        };

        // 3. מציאת חוק
        const flowDoc = await AgentFlow.findOne({ flowRouteName });
        let matchedRule = null;

        if (flowDoc && flowDoc.rules) {
            
            // שלב א': חיפוש התאמה חכמה (Fuzzy Match)
            if (detectedEmotion) {
                matchedRule = flowDoc.rules.find(r => {
                    if (!r.emotionPattern) return false;

                    // מנרמלים את הטקסטים (מסירים רווחים מיותרים)
                    const ruleP = r.emotionPattern.trim();
                    const userE = detectedEmotion.trim();

                    // בדיקה: האם הרגש מופיע בתוך הכלל, או הכלל בתוך הרגש?
                    // דוגמה: כלל="חרדה", רגש="חרדה ותסכול" -> יחזיר אמת
                    const directMatch = ruleP.includes(userE) || userE.includes(ruleP);

                    // 2. בדיקה חדשה: התאמה למילות המפתח (keywords)
                    let keywordMatch = false;
                    if (r.keywords && Array.isArray(r.keywords)) {
                        // הפונקציה some רצה על המערך ובודקת אם *אחת* המילים מתאימה
                        keywordMatch = r.keywords.some(k => {
                            const cleanKey = k.trim();
                            // האם הרגש של המשתמש מכיל את מילת המפתח (או להפך)
                            return cleanKey && (userE.includes(cleanKey) || cleanKey.includes(userE));
                        });
                    }

                    // מחזירים אמת אם מצאנו התאמה באחד מהם
                    return directMatch || keywordMatch;
                });
            }

            // שלב ב': אם לא נמצא חוק ספציפי, הולכים לדיפולט
            if (!matchedRule) {
                console.log("⚠️ לא נמצא חוק ספציפי, עובר לברירת מחדל");
                matchedRule = flowDoc.rules.find(r =>
                    r.emotionPattern === 'DEFAULT' ||
                    r.emotionPattern === 'כללי'
                );
            }
        }

        if (matchedRule) {
            console.log("✅ נמצא חוק:", matchedRule.emotionPattern);
        }

        // 4. בניית הפרומפט הסופי
        console.log("++++++++++rule+++++++++", matchedRule);
        const fullPrompt = buildFullPrompt(promptData, matchedRule, flowRouteName);

        res.json({ success: true, prompt: fullPrompt });

    } catch (err) {
        console.error("Prompt Error:", err);
        res.status(500).json({ error: err.message });
    }
};