import AgentFlow from '../models/AgentFlow.js';
import { generateChatSummary } from '../services/summaryService.js';
import { ensureMongooseConnection } from '../modules/mongooseConnect.js';
import Conversation from '../models/Conversation.js';

const buildFullPrompt = (data, matchedRule, flowName) => {
    let instructions = matchedRule ?
        `### אסטרטגיה (${matchedRule.emotionPattern})\n* סגנון: ${matchedRule.agentType}\n* כיוון: ${matchedRule.agentResponse}` :
        `### הנחיה כללית\nפעל כפסיכולוג בגישת ${flowName}. זיהיתי רגש של "${data.emotionPattern}" - אנא התאם את המענה לרגש זה.`;
    return `
You are "AIME", an expert clinical AI psychologist.

### 🛠️ SYSTEM DIAGNOSTICS
* SUMMARY STATUS: ${data.summarySource}
* ACTIVE PROTOCOL: ${data.activeRule}
* DETECTED EMOTION: "${data.emotionPattern}"

### 📜 PROTOCOL INSTRUCTIONS
${instructions}

### 🧠 CONTEXT & MEMORY
[Long-Term Insight]:
${data.summaryText}

[Short-Term Memory]:
${data.recentHistoryText}

### 🚀 TRAJECTORY & OBJECTIVE
USER INPUT: "${data.userAnswer}"

OPERATIONAL GOAL:
You are currently at step: [Processing & Advancing].
1. Validate the user's emotion (${data.emotionPattern}).
2. Use the insight from the summary (${data.summarySource}) to maintain context.
3. CRITICAL: Do not just mirror the user. Ask a question or provide an insight that moves the conversation to the next depth level based on the "${data.activeRule}" protocol.
`;
};
// --- הפונקציה הראשית ---
export const generateFullPromptFromData = async (req, res) => {
    try {
        await ensureMongooseConnection();
        const { flowRouteName, clientData } = req.body;
        let summarySource = "None";
        const conversationId = req.params.conversationId || req.body.conversationId;
        let previousSummary = clientData.summary || "";
        if (!previousSummary && conversationId) {
            try {
                const conversationDoc = await Conversation.findOne({ conversationId });
                if (conversationDoc && conversationDoc.summary) {
                    previousSummary = conversationDoc.summary;
                    summarySource = "Database Backup";
                    console.log("✅ (Controller) סיכום קודם שוחזר מה-DB");
                }
            } catch (e) {
                console.log("⚠️ (Controller) לא הצלחתי לשלוף סיכום מה-DB:", e.message);
            }
        }

        console.log("clientData", clientData)
        let summaryAsString = "";
        if (previousSummary && typeof previousSummary === 'object') {
            summaryAsString = previousSummary.text || JSON.stringify(previousSummary);
        } else {
            summaryAsString = String(previousSummary || "");
        }
        // תיקון למניעת הזיות בהתחלה
        let freshSummary = null;

        // בודקים אם יש בכלל היסטוריה משמעותית לסכם
        const historyLength = (clientData.messages || []).length;

        if (historyLength > 1) { // רק אם יש יותר מהודעה אחת
            console.log("⏳ מייצר סיכום בזמן אמת...");
            freshSummary = await generateChatSummary(
                clientData.messages || [],
                summaryAsString || ""
            );
        } else {
            console.log("ℹ️ שיחה חדשה/קצרה מדי - דילוג על סיכום למניעת הזיות");
            freshSummary = {
                mainTopic: "תחילת שיחה",
                dominantEmotion: "ניטרלי/התחלתי",
                text: "זוהי תחילת השיחה. אין עדיין מידע מסכם."
            };
            summarySource = "Initial State";
        }
        console.log("✅ סיכום התקבל:", JSON.stringify(freshSummary, null, 2));
        summarySource = "Real-Time AI Analysis";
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

        // טיפול בסיכום אם הוא אובייקט 
        let summaryForPrompt = "";
        if (freshSummary && typeof freshSummary === 'object') {
            let safeText = freshSummary.text || '';
            if (typeof safeText === 'object') {
                safeText = JSON.stringify(safeText);
            }
            summaryForPrompt = `
            * נושא מרכזי: ${freshSummary.mainTopic || 'לא זוהה'}
            * רגש דומיננטי: ${freshSummary.dominantEmotion || 'לא זוהה'}
            * סיכום מילולי: ${freshSummary.text || ''}
            `.trim();
        } else {
            summaryForPrompt = String(freshSummary);
        }


        const flowDoc = await AgentFlow.findOne({ flowRouteName });
        let matchedRule = null;

        if (flowDoc && flowDoc.rules) {

            if (detectedEmotion) {
                matchedRule = flowDoc.rules.find(r => {
                    if (!r.emotionPattern) return false;

                    const ruleP = r.emotionPattern.trim();
                    const userE = detectedEmotion.trim();
                    const directMatch = ruleP.includes(userE) || userE.includes(ruleP);

                    let keywordMatch = false;
                    if (r.keywords && Array.isArray(r.keywords)) {
                        keywordMatch = r.keywords.some(k => {
                            const cleanKey = k.trim();
                            return cleanKey && (userE.includes(cleanKey) || cleanKey.includes(userE));
                        });
                    }
                    return directMatch || keywordMatch;
                });
            }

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
        const promptData = {
            summaryText: summaryForPrompt || "לא ניתן היה ליצור סיכום.",
            recentHistoryText: clientData.recentHistoryText,
            userAnswer: clientData.userAnswer,
            emotionPattern: detectedEmotion,
            summarySource: summarySource,
            activeRule: matchedRule ? matchedRule.emotionPattern : "Default Logic"
        };
        const fullPrompt = buildFullPrompt(promptData, matchedRule, flowRouteName);

        res.json({ success: true, prompt: fullPrompt });

    } catch (err) {
        console.error("Prompt Error:", err);
        res.status(500).json({ error: err.message });
    }
};