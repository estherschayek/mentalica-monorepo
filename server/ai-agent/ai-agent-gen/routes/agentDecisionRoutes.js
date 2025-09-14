/**
 * agentDecisionRoutes.js
 * Routes לניהול וצפייה בהחלטות הסוכן המתאם
 */

import express from 'express';
import {
    getDecisionStatistics,
    getConversationDecisions,
    searchDecisions,
    getPerformanceReport
} from '../controllers/agentDecisionController.js';

const router = express.Router();

/**
 * @route GET /api/chat/agent-decisions/statistics
 * @desc קבלת סטטיסטיקות כלליות על החלטות הסוכן
 * @params timeframe (ימים, ברירת מחדל: 7), userId (אופציונלי)
 */
router.get('/statistics', getDecisionStatistics);

/**
 * @route GET /api/chat/agent-decisions/conversation/:conversationId
 * @desc קבלת כל ההחלטות של שיחה ספציפית
 * @params includeDetails (true/false, ברירת מחדל: true)
 */
router.get('/conversation/:conversationId', getConversationDecisions);

/**
 * @route GET /api/chat/agent-decisions/search
 * @desc חיפוש החלטות לפי קריטריונים שונים
 * @params decision, userId, minConfidence, maxConfidence, minCriteria, maxCriteria,
 *         hasEmotionalDisclosure, hasExplicitHelpRequest, stepTransition,
 *         fromDate, toDate, limit, page
 */
router.get('/search', searchDecisions);

/**
 * @route GET /api/chat/agent-decisions/performance-report
 * @desc קבלת דו"ח ביצועים מפורט
 * @params timeframe (ימים, ברירת מחדל: 30), userId (אופציונלי)
 */
router.get('/performance-report', getPerformanceReport);

/**
 * @route GET /api/chat/agent-decisions/health
 * @desc בדיקת תקינות השירות
 */
router.get('/health', async (req, res) => {
    try {
        const { default: AgentDecision } = await import('../../../commonServer/models/AgentDecision.js');
        const recentCount = await AgentDecision.countDocuments({
            timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });

        res.json({
            success: true,
            status: 'healthy',
            data: {
                recentDecisions24h: recentCount,
                timestamp: new Date()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            status: 'unhealthy',
            error: error.message
        });
    }
});

export default router;
