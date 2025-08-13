import express from 'express';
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
    getUserProfile,
    deleteUserProfile,
    getConversation,
    getUserConversations
} from '../modules/conversationStore.js';
import { saveSummary, getSummary, deleteSummary } from '../modules/summaryStore.js';
import conversationManager from '../modules/conversationManager.js';

const router = express.Router();

// אתחול המערכת המתקדמת בעת הפעלת השרת
initializeAdvancedSystem();

// Route לשליחת הודעה עם Context Aware AI
router.post('/send', async (req, res) => {
    try {


        const { userId, message, conversationId } = req.body;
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

        // קביעת שלב נוכחי (ברירת מחדל: 1)
        let currentStage = 1;
        if (conversation && conversation.stage) {
            currentStage = conversation.stage;
        }


        // ניתוח רגש לפני קביעת שלב (כדי להעביר ל-getNextStage)
        let emotionAnalysis = null;
        try {
            // נשתמש בפונקציה מ-empathyAgent (אם קיימת)
            const { analyzeEmotion } = await import('../modules/empathyAgent.js');
            emotionAnalysis = await analyzeEmotion(message);
        } catch (err) {
            console.warn('⚠️ לא הצלחנו לבצע ניתוח רגש מתקדם:', err.message);
        }

        // קביעת השלב הבא עם emotionAnalysis
        const nextStage = conversationManager.getNextStage(currentStage, message, history, emotionAnalysis);
        const stageSummary = conversationManager.summarizeStage(nextStage, history);

        // הפעלת הסוכן המתאים (כעת: createEmpathicResponse בלבד)
        let agentResult;
        agentResult = await createEmpathicResponse(userId, message, conversationId, stageSummary);

        // עדכון השיחה במסד הנתונים (כולל שלב)
        if (conversationId) {
            const { updateConversationStage } = await import('../modules/conversationStore.js');
            await updateConversationStage(conversationId, nextStage);
        }

        // שמירת תקציר
        await saveSummary(userId, agentResult);

        // שליפת השיחה המעודכנת והתקציר מתוך השיחה
        const updatedConversation = await getConversation(agentResult.conversationId || conversationId);
        const summary = updatedConversation?.summary || null;

        // Return all relevant objects for full client display
        res.json({
            success: true,
            response: agentResult.response,
            conversationId: agentResult.conversationId,
            stage: nextStage,
            stageSummary,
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

// Route לקבלת תקציר משתמש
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
        const conversations = await getUserConversationsList(userId, limit);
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
        const { message } = req.body;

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
        let currentStage = 1;
        if (conversation && conversation.messages) {
            history = conversation.messages;
            if (conversation.stage) currentStage = conversation.stage;
        }

        // ניתוח רגש לפני קביעת שלב (כדי להעביר ל-getNextStage)
        let emotionAnalysis = null;
        try {
            const { analyzeEmotion } = await import('../modules/empathyAgent.js');
            emotionAnalysis = await analyzeEmotion(message);
        } catch (err) {
            console.warn('⚠️ לא הצלחנו לבצע ניתוח רגש מתקדם:', err.message);
        }

        // קביעת השלב הבא עם emotionAnalysis
        const nextStage = conversationManager.getNextStage(currentStage, message, history, emotionAnalysis);
        const stageSummary = conversationManager.summarizeStage(nextStage, history);

        // הפעלת הסוכן המתאים
        let agentResult;
        agentResult = await createEmpathicResponse(userId, message, conversationId, stageSummary);

        // עדכון השיחה במסד הנתונים (כולל שלב)
        if (conversationId) {
            const { updateConversationStage } = await import('../modules/conversationStore.js');
            await updateConversationStage(conversationId, nextStage);
        }

        // שליפת השיחה המעודכנת והתקציר מתוך השיחה
        const updatedConversation = await getConversation(agentResult.conversationId || conversationId);
        const summary = updatedConversation?.summary || null;

        // Return all relevant objects for full client display (same as /send)
        res.json({
            success: true,
            response: agentResult.response,
            conversationId: agentResult.conversationId,
            stage: nextStage,
            stageSummary,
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

export default router;
