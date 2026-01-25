import express from 'express';
import AgentFlow from '../models/AgentFlow.js';
import { ensureMongooseConnection } from '../modules/mongooseConnect.js';
import Conversation from '../models/Conversation.js';

// --- פונקציית העזר לבניית המחרוזת ---
const buildFullPrompt = (data, matchedRule, flowName) => {
    let instructions = matchedRule ?
        `### אסטרטגיה (${matchedRule.emotionPattern})\n* סגנון: ${matchedRule.agentType}\n* כיוון: ${matchedRule.agentResponse}` :
        `### הנחיה כללית\nפעל כפסיכולוג בגישת ${flowName}. זיהיתי רגש של "${data.emotionPattern}" - אנא התאם את המענה לרגש זה.`;
    
        const genderInstruction = data.userGender && data.userGender !== 'לא צוין' 
        ? `* IMPORTANT: The user is ${data.userGender}. Adjust your Hebrew grammar (Lashon Pniya) accordingly.`
        : `* Note: Gender is unspecified. Use gender-neutral phrasing where possible.`;
    return `
You are "AIME", an expert clinical AI psychologist.

### 🛠️ SYSTEM DIAGNOSTICS
* SUMMARY STATUS: ${data.summarySource}
* ACTIVE PROTOCOL: ${data.activeRule}
* DETECTED EMOTION: "${data.emotionPattern}"

### 👤 USER PROFILE 
* Gender: ${data.userGender}
* Age: ${data.userAge}
${genderInstruction}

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
3. CRITICAL: Do not just mirror the user. Instead of just asking "why", offer a gentle psychological hypothesis or interpretation about the user's situation to provoke deeper thinking. Move the conversation to the next depth level.`;
};

// --- הפונקציה הראשית ---
export const generateFullPromptFromData = async (req, res) => {
    try {
        await ensureMongooseConnection();
        const { flowRouteName, clientData } = req.body;
        
        let summarySource = "None";
        const conversationId = req.params.conversationId || req.body.conversationId;
        
        const userGender = clientData.gender || "לא צוין";
        const userAge = clientData.age || "לא צוין";
        // 1. קבלת סיכום קיים (מהלקוח או מה-DB)
        let currentSummary = clientData.summary || null;
        if (currentSummary) {
            summarySource = "Client Data";
        }

        // אם אין מהלקוח, ננסה לשלוף מה-DB (שליפה מהירה)
        if (!currentSummary && conversationId) {
            try {
                const conversationDoc = await Conversation.findOne({ conversationId });
                if (conversationDoc && conversationDoc.summary) {
                    currentSummary = conversationDoc.summary;
                    summarySource = "Database Backup";
                    console.log("✅ (Controller) סיכום נשלף מה-DB");
                }
            } catch (e) {
                console.warn("⚠️ (Controller) שגיאה בשליפה מה-DB:", e.message);
            }
        }

        // 2. עיבוד הסיכום לטקסט (Formatting במקום Generating)
        let summaryForPrompt = "No prior summary available.";
        let detectedEmotion = "כללי";

        if (currentSummary) {
            // בדיקה אם זה אובייקט (הסכמה החדשה)
            if (typeof currentSummary === 'object') {
                // חילוץ רגש מתוך הסיכום הקיים
                if (currentSummary.dominantEmotion) detectedEmotion = currentSummary.dominantEmotion;
                else if (currentSummary.emotionalState) detectedEmotion = currentSummary.emotionalState;

                // המרה לטקסט קריא עבור הפרומפט
                const mainTopic = currentSummary.mainTopic || "לא זוהה";
                const problem = currentSummary.currentIssue?.primaryProblem || "לא צוינה";
                const info = currentSummary.collectedInfo || "";
                
                summaryForPrompt = `
                * נושא מרכזי: ${mainTopic}
                * רגש דומיננטי: ${detectedEmotion}
                * בעיה נוכחית: ${problem}
                * מידע שנאסף: ${info}
                `.trim();
            } 
            // תמיכה לאחור אם זה סתם טקסט
            else if (typeof currentSummary === 'string') {
                summaryForPrompt = currentSummary;
            }
        }

        // 3. קביעת הרגש הסופי (עדיפות למה שהלקוח שלח במפורש)
        if (clientData.emotionPattern && clientData.emotionPattern !== "כללי") {
            detectedEmotion = clientData.emotionPattern;
            console.log(`🎯 רגש נבחר (מהלקוח): "${detectedEmotion}"`);
        } else {
            console.log(`🤖 רגש נבחר (מהסיכום): "${detectedEmotion}"`);
        }

        // 4. שליפת חוקים (לוגיקה מקומית)
        const flowDoc = await AgentFlow.findOne({ flowRouteName });
        let matchedRule = null;

        if (flowDoc && flowDoc.rules) {
            if (detectedEmotion && detectedEmotion !== "כללי") {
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
                // fallback
                matchedRule = flowDoc.rules.find(r => 
                    r.emotionPattern === 'DEFAULT' || r.emotionPattern === 'כללי'
                );
            }
        }

        if (matchedRule) {
            console.log("✅ נמצא חוק:", matchedRule.emotionPattern);
        }

        // 5. הרכבת הנתונים ובניית הפרומפט
        const promptData = {
            summaryText: summaryForPrompt,
            recentHistoryText: clientData.recentHistoryText,
            userAnswer: clientData.userAnswer,
            emotionPattern: detectedEmotion,
            summarySource: summarySource,
            activeRule: matchedRule ? matchedRule.emotionPattern : "Default Logic",
            userGender: userGender,
            userAge: userAge
        };

        const fullPrompt = buildFullPrompt(promptData, matchedRule, flowRouteName);

        res.json({ success: true, prompt: fullPrompt });

    } catch (err) {
        console.error("Prompt Error:", err);
        res.status(500).json({ error: err.message });
    }
};