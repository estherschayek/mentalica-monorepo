import express from 'express';
import OpenAI from 'openai';
// import { createContextAwareResponse } from '../modules/contextAwareAgent.js';
import {
    createEmpathicResponse,
    getUserConversationsList,
    continueConversation,
    endConversation,
    getPersonalInsights,
    initializeAdvancedSystem,
    performMaintenance,
    findActiveConversation,
    resumeConversationFromHistory,
    saveConversationState
} from '../modules/empathyAgent.js';
import {
    createNewConversation,
    addMessageToConversation,
    getUserProfile,
    deleteUserProfile,
    getConversation,
    getUserConversations
} from '../modules/conversationStore.js';
import {
    getSummary,
    deleteSummary,
    getExtendedSummary,
    updatePersonalInfo,
    updateTherapeuticTracking,
    updateIssueBackground
} from '../modules/summaryStore.js';

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// אתחול המערכת המתקדמת בעת הפעלת השרת
initializeAdvancedSystem();

// Route לשליחת הודעה עם Context Aware AI
router.post('/send', async (req, res) => {
    try {


        const { userId, message, conversationId, rawUserText, fullPrompt } = req.body;
        // ולידציה קשיחה למזהים
        if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
            console.error(`[SERVER] מזהה משתמש לא תקין:`, userId);
            return res.status(400).json({
                error: 'מזהה משתמש לא תקין',
                success: false
            });
        }
        if (!message || typeof message !== 'string' || message.trim() === '') {
            return res.status(400).json({
                error: 'חסרה הודעה',
                success: false
            });
        }

        // שליפת היסטוריית שיחה
        let history = [];
        let conversation = null;
        if (conversationId) {
            conversation = await getConversation(conversationId);
            if (conversation && conversation.messages) {
                history = conversation.messages;
            }
        }

        // הפעלת הסוכן המתאים עם המערכת החכמה החדשה
        let agentResult;
        const textToSave = rawUserText || message;
        // textToSave הוספתי כפרמטר רביעי
        agentResult = await createEmpathicResponse(userId, message, conversationId, textToSave, { fullPrompt: fullPrompt });

        // שליפת השיחה המעודכנת והתקציר מתוך השיחה
        const updatedConversation = await getConversation(agentResult.conversationId || conversationId);
        const summary = updatedConversation?.summary || null;

        // Return all relevant objects for full client display
        res.json({
            success: true,
            response: agentResult.response,
            conversationId: agentResult.conversationId,
            userMessageObj: agentResult.userMessageObj,
            agentMessageObj: agentResult.agentMessageObj,
            emotionAnalysis: agentResult.emotionAnalysis,
            knowledgeUsed: agentResult.knowledgeUsed,
            processingTime: agentResult.processingTime,
            isNewConversation: agentResult.isNewConversation,
            conversationSaved: agentResult.conversationSaved,
            analysis: agentResult.analysis || {},
            timestamp: new Date().toISOString(),
            summaryObj: summary,
            // החזרת סיכום הודעות מלא מתוך השיחה
            messages: updatedConversation?.messages || [],
        });

    } catch (error) {
        console.error('שגיאה בעיבוד ההודעה:', error);
        res.status(500).json({
            error: 'שגיאה פנימית בשרת',
            message: error.message
        });
    }
});

// Streamed response for prompt-based calls
router.post('/send-stream', async (req, res) => {
    try {
        const { userId, message, conversationId, rawUserText, fullPrompt } = req.body;
        if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
            return res.status(400).json({ error: 'מזהה משתמש לא תקין', success: false });
        }
        if (!message || typeof message !== 'string' || message.trim() === '') {
            return res.status(400).json({ error: 'חסרה הודעה', success: false });
        }

        let currentConversationId = conversationId;
        if (currentConversationId) {
            const existing = await getConversation(currentConversationId);
            if (!existing) currentConversationId = null;
        }
        if (!currentConversationId) {
            currentConversationId = await createNewConversation(userId);
        }

        const userContent = rawUserText || message;
        await addMessageToConversation(currentConversationId, {
            type: 'user',
            content: userContent,
            metadata: { fullPrompt: fullPrompt || null, step: 'stream' }
        });

        res.status(200);
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders?.();

        const model = process.env.OPENAI_STREAM_MODEL || "gpt-4o-mini";
        const startedAt = Date.now();
        let fullText = "";

        const controller = new AbortController();
        req.on("close", () => controller.abort());

        const stream = await openai.chat.completions.create({
            model,
            messages: [{ role: "user", content: String(fullPrompt || message) }],
            stream: true
        }, { signal: controller.signal });

        for await (const part of stream) {
            const token = part.choices?.[0]?.delta?.content || "";
            if (!token) continue;
            fullText += token;
            res.write(`data: ${JSON.stringify({ token })}\n\n`);
        }

        await addMessageToConversation(currentConversationId, {
            type: 'agent',
            content: fullText,
            aiModel: model,
            processingTime: Date.now() - startedAt,
            metadata: { step: 'stream' }
        });

        res.write(`data: ${JSON.stringify({ done: true, fullText })}\n\n`);
        res.end();
    } catch (error) {
        console.error("שגיאה בסטרימינג:", error);
        try {
            res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        } catch (e) {}
        res.end();
    }
});

// Route לקבלת תקציר משתמש (תאימות לאחור + נתונים חדשים)
router.get('/summary/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const summary = await getSummary(userId);
        if (!summary) {
            return res.status(404).json({
                error: 'לא נמצא תקציר עבור המשתמש',
                message: 'אין שיחות קודמות'
            });
        }

        // הוספת תקציר מורחב אם זמין
        try {
            const extendedSummary = await getExtendedSummary(userId);
            summary.extended = extendedSummary;
        } catch (error) {
            console.warn('לא ניתן לשלוף תקציר מורחב:', error.message);
        }

        res.json({
            success: true,
            summary: summary
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בשליפת התקציר',
            message: error.message
        });
    }
});

// Route לאיפוס נתוני משתמש
router.delete('/reset/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        // מחיקה מהמערכת החדשה
        await deleteUserProfile(userId);

        // מחיקה מהמערכת הישנה (תאימות לאחור)
        await deleteSummary(userId);

        res.json({
            success: true,
            message: 'נתוני המשתמש נמחקו בהצלחה'
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה במחיקת נתוני המשתמש',
            message: error.message
        });
    }
});

// Route לקבלת היסטוריית שיחות
router.get('/conversations/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 50;

        console.log(`🔍 מבקש היסטוריית שיחות עבור משתמש: ${userId}`);
        const conversations = await getUserConversations(userId, limit);
        console.log(`📋 נמצאו ${conversations.length} שיחות`);

        res.json({
            success: true,
            user_id: userId,
            conversations: conversations
        });
    } catch (error) {
        console.error('שגיאה בקבלת היסטוריית שיחות:', error);
        res.status(500).json({
            error: 'שגיאה בקבלת היסטוריית שיחות',
            message: error.message
        });
    }
});

// Route להמשך שיחה קיימת
router.post('/continue/:userId/:conversationId', async (req, res) => {
    try {

        const { userId, conversationId } = req.params;
        //rawUserText הוספתי גם חילוץ והצבה ל
        const { message, rawUserText, fullPrompt} = req.body;
        // ולידציה קשיחה
        if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
            console.error(`[SERVER] מזהה משתמש לא תקין (המשך):`, userId);
            return res.status(400).json({
                error: 'מזהה משתמש לא תקין',
                success: false
            });
        }
        if (!conversationId || typeof conversationId !== 'string' || conversationId.trim() === '') {
            console.error(`[SERVER] מזהה שיחה לא תקין (המשך):`, conversationId);
            return res.status(400).json({
                error: 'מזהה שיחה לא תקין',
                success: false
            });
        }
        if (!message || typeof message !== 'string' || message.trim() === '') {
            return res.status(400).json({
                error: 'חסרה הודעה',
                success: false
            });
        }

        // בדיקת תקינות בסיסית - אם השיחה לא קיימת, פשוט ניצור חדשה
        console.log(`🔍 ממשיך שיחה: ${conversationId} עבור משתמש ${userId}`);

        // שליפת שיחה והיסטוריה
        const conversation = await getConversation(conversationId);
        let history = [];
        if (conversation && conversation.messages) {
            history = conversation.messages;
        }

        // הפעלת הסוכן המתאים עם המערכת החכמה החדשה
        let agentResult;
        //textToSave הוספתי את   
        const textToSave = rawUserText || message;
        agentResult = await createEmpathicResponse(userId, message, conversationId, textToSave, { fullPrompt: fullPrompt });

        // שליפת השיחה המעודכנת והתקציר מתוך השיחה
        const updatedConversation = await getConversation(agentResult.conversationId || conversationId);
        const summary = updatedConversation?.summary || null;

        // Return all relevant objects for full client display (same as /send)
        res.json({
            success: true,
            response: agentResult.response,
            conversationId: agentResult.conversationId,
            userMessageObj: agentResult.userMessageObj,
            agentMessageObj: agentResult.agentMessageObj,
            emotionAnalysis: agentResult.emotionAnalysis,
            knowledgeUsed: agentResult.knowledgeUsed,
            processingTime: agentResult.processingTime,
            isNewConversation: agentResult.isNewConversation,
            conversationSaved: agentResult.conversationSaved,
            analysis: agentResult.analysis || {},
            timestamp: new Date().toISOString(),
            summaryObj: summary,
            // החזרת סיכום הודעות מלא מתוך השיחה
            messages: updatedConversation?.messages || [],
        });

    } catch (error) {
        console.error('❌ שגיאה ב-route המשך שיחה:', error);

        // ניסיון אחרון לטפל בשגיאה
        try {
            const { userId } = req.params;
            const { message } = req.body;

            // פשוט ניצור שיחה חדשה
            const result = await createEmpathicResponse(userId, message, null);

            if (result.response) {
                return res.json({
                    success: true,
                    response: result.response,
                    conversation_id: result.conversationId,
                    action: 'emergency_recovery',
                    message: 'נוצרה שיחה חדשה לאחר שגיאה',
                    timestamp: new Date().toISOString()
                });
            }
        } catch (recoveryError) {
            console.error('❌ גם התאוששות חירום נכשלה:', recoveryError);
        }

        res.status(500).json({
            error: 'שגיאה בהמשך השיחה',
            message: error.message,
            suggestion: 'נסה להתחיל שיחה חדשה'
        });
    }
});

// Route לסיום שיחה
router.post('/end-conversation/:userId/:conversationId', async (req, res) => {
    try {
        const { userId, conversationId } = req.params;
        const { feedback } = req.body;

        const result = await endConversation(userId, conversationId, feedback);

        res.json({
            success: true,
            message: 'השיחה הסתיימה בהצלחה',
            conversation_summary: result
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בסיום השיחה',
            message: error.message
        });
    }
});

// Route לקבלת שיחה ספציפית
router.get('/conversation/:userId/:conversationId', async (req, res) => {
    try {
        const { userId, conversationId } = req.params;
        // ולידציה קשיחה
        if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
            console.error(`[SERVER] מזהה משתמש לא תקין (שליפת שיחה):`, userId);
            return res.status(400).json({
                error: 'מזהה משתמש לא תקין',
                success: false
            });
        }
        if (!conversationId || typeof conversationId !== 'string' || conversationId.trim() === '') {
            console.error(`[SERVER] מזהה שיחה לא תקין (שליפת שיחה):`, conversationId);
            return res.status(400).json({
                error: 'מזהה שיחה לא תקין',
                success: false
            });
        }
        console.log(`🔍 מבקש שיחה: ${conversationId} עבור משתמש: ${userId}`);

        const conversation = await getConversation(conversationId);
        console.log(`📞 שיחה נמצאה:`, conversation ? 'כן' : 'לא');

        if (!conversation) {
            console.log(`❌ שיחה ${conversationId} לא נמצאה במסד הנתונים`);
            return res.status(404).json({
                error: 'שיחה לא נמצאה',
                success: false
            });
        }

        // וידוא שהשיחה שייכת למשתמש
        if (conversation.userId !== userId) {
            console.log(`❌ שיחה ${conversationId} לא שייכת למשתמש ${userId} (שייכת ל-${conversation.userId})`);
            return res.status(403).json({
                error: 'שיחה לא שייכת למשתמש',
                success: false
            });
        }

        console.log(`✅ מחזיר שיחה ${conversationId} עם ${conversation.messages?.length || 0} הודעות`);
        res.json({
            success: true,
            conversation: conversation
        });
    } catch (error) {
        console.error('שגיאה בקבלת נתוני השיחה:', error);
        res.status(500).json({
            error: 'שגיאה בקבלת נתוני השיחה',
            message: error.message,
            success: false
        });
    }
});

// Route לקבלת תובנות אישיות על המשתמש
router.get('/insights/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const insights = await getPersonalInsights(userId);

        res.json({
            success: true,
            user_id: userId,
            insights: insights
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בקבלת תובנות אישיות',
            message: error.message
        });
    }
});

// Route לתחזוקת המערכת
router.post('/maintenance', async (req, res) => {
    try {
        const result = await performMaintenance();

        res.json({
            success: true,
            message: 'תחזוקת המערכת הושלמה בהצלחה',
            maintenance_result: result
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בתחזוקת המערכת',
            message: error.message
        });
    }
});

// Route לבדיקת תקינות שיחה
router.get('/validate/:userId/:conversationId', async (req, res) => {
    try {
        const { userId, conversationId } = req.params;

        // בדיקה פשוטה - האם השיחה קיימת ושייכת למשתמש
        const conversation = await getConversation(conversationId);
        const valid = conversation && conversation.userId === userId;

        res.json({
            success: true,
            validation: {
                valid: valid,
                reason: valid ? 'שיחה תקינה' : 'שיחה לא נמצאה או לא שייכת למשתמש',
                conversationExists: !!conversation,
                belongsToUser: conversation ? conversation.userId === userId : false
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בבדיקת תקינות שיחה',
            message: error.message
        });
    }
});

// Route לטיפול בשיחות שבורות
router.post('/recover/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { conversationId, message } = req.body;

        // פשוט ננסה ליצור שיחה חדשה
        const result = await createEmpathicResponse(userId, message, null);

        if (result.response) {
            res.json({
                success: true,
                result: {
                    action: 'created_new_conversation',
                    conversationId: result.conversationId,
                    response: result.response
                },
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'לא הצלחתי ליצור שיחה חדשה',
                timestamp: new Date().toISOString()
            });
        }

    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בטיפול בשיחה שבורה',
            message: error.message
        });
    }
});

// Routes חדשים לניהול מידע מורחב

// Route לקבלת תקציר מורחב
router.get('/extended-summary/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const extendedSummary = await getExtendedSummary(userId);
        if (!extendedSummary) {
            return res.status(404).json({
                error: 'לא נמצא פרופיל עבור המשתמש',
                message: 'אין נתונים'
            });
        }
        res.json({
            success: true,
            summary: extendedSummary
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בשליפת התקציר המורחב',
            message: error.message
        });
    }
});

// Route לעדכון מידע אישי
router.put('/personal-info/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const personalInfo = req.body;

        await updatePersonalInfo(userId, personalInfo);

        res.json({
            success: true,
            message: 'מידע אישי עודכן בהצלחה'
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בעדכון מידע אישי',
            message: error.message
        });
    }
});

// Route לעדכון מעקב טיפולי
router.put('/therapeutic-tracking/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const trackingData = req.body;

        await updateTherapeuticTracking(userId, trackingData);

        res.json({
            success: true,
            message: 'מעקב טיפולי עודכן בהצלחה'
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בעדכון מעקב טיפולי',
            message: error.message
        });
    }
});

// Route לעדכון רקע בעיה בשיחה
router.put('/issue-background/:conversationId', async (req, res) => {
    try {
        const { conversationId } = req.params;
        const issueData = req.body;

        await updateIssueBackground(conversationId, issueData);

        res.json({
            success: true,
            message: 'רקע הבעיה עודכן בהצלחה'
        });
    } catch (error) {
        res.status(500).json({
            error: 'שגיאה בעדכון רקע הבעיה',
            message: error.message
        });
    }
});

export default router;
