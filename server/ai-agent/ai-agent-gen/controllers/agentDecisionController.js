/**
 * agentDecisionController.js
 * Controller לניהול וצפייה בהחלטות הסוכן המתאם
 * מאפשר ניתוח, מעקב ושיפור הביצועים של החלטות הסוכן
 */

// נטען את המודל עם dynamic import בתוך הפונקציות

/**
 * קבלת סטטיסטיקות כלליות על החלטות הסוכן
 */
async function getDecisionStatistics(req, res) {
    try {
        const { ensureMongooseConnection } = await import('../modules/mongooseConnect.js');
        const connected = await ensureMongooseConnection();

        if (!connected) {
            return res.status(503).json({
                success: false,
                error: 'מסד הנתונים לא זמין'
            });
        }

        const { default: AgentDecision } = await import('../models/AgentDecision.js');
        const { timeframe = 7, userId } = req.query;

        const since = new Date();
        since.setDate(since.getDate() - parseInt(timeframe));

        const matchCondition = { timestamp: { $gte: since } };
        if (userId) matchCondition.userId = userId;

        // סטטיסטיקות בסיסיות
        const [
            totalDecisions,
            decisionDistribution,
            avgConfidence,
            transitionPatterns,
            criteriaStats
        ] = await Promise.all([
            // סה"כ החלטות
            AgentDecision.countDocuments(matchCondition),

            // התפלגות החלטות
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $group: {
                        _id: '$decision',
                        count: { $sum: 1 },
                        avgConfidence: { $avg: '$confidence' },
                        avgCriteriaCount: { $avg: '$criteriaCount' }
                    }
                },
                { $sort: { count: -1 } }
            ]),

            // רמת ביטחון ממוצעת
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $group: {
                        _id: null,
                        avgConfidence: { $avg: '$confidence' },
                        maxConfidence: { $max: '$confidence' },
                        minConfidence: { $min: '$confidence' }
                    }
                }
            ]),

            // דפוסי מעבר
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $group: {
                        _id: '$stepTransition',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]),

            // סטטיסטיקות קריטריונים
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $group: {
                        _id: null,
                        avgCriteriaCount: { $avg: '$criteriaCount' },
                        emotionalDisclosureRate: {
                            $avg: { $cond: ['$criteriaAnalysis.emotionalDisclosure', 1, 0] }
                        },
                        eventContextRate: {
                            $avg: { $cond: ['$criteriaAnalysis.eventOrContext', 1, 0] }
                        },
                        opennessRate: {
                            $avg: { $cond: ['$criteriaAnalysis.opennessScore', 1, 0] }
                        },
                        guidanceReadinessRate: {
                            $avg: { $cond: ['$criteriaAnalysis.readinessForGuidance', 1, 0] }
                        },
                        exhaustionRate: {
                            $avg: { $cond: ['$criteriaAnalysis.silenceOrExhaustion', 1, 0] }
                        }
                    }
                }
            ])
        ]);

        res.json({
            success: true,
            data: {
                timeframe: parseInt(timeframe),
                totalDecisions,
                decisionDistribution,
                confidence: avgConfidence[0] || { avgConfidence: 0 },
                transitionPatterns,
                criteriaStats: criteriaStats[0] || {},
                generatedAt: new Date()
            }
        });

    } catch (error) {
        console.error('שגיאה בקבלת סטטיסטיקות החלטות:', error);
        res.status(500).json({
            success: false,
            error: 'שגיאה בשרת',
            message: error.message
        });
    }
}

/**
 * קבלת החלטות של שיחה ספציפית
 */
async function getConversationDecisions(req, res) {
    try {
        const { ensureMongooseConnection } = await import('../modules/mongooseConnect.js');
        const connected = await ensureMongooseConnection();

        if (!connected) {
            return res.status(503).json({
                success: false,
                error: 'מסד הנתונים לא זמין'
            });
        }

        const { default: AgentDecision } = await import('../models/AgentDecision.js');
        const { conversationId } = req.params;
        const { includeDetails = 'true' } = req.query;

        const query = AgentDecision.find({ conversationId }).sort({ messageIndex: 1 });

        if (includeDetails === 'false') {
            query.select('decision messageIndex timestamp confidence criteriaCount');
        }

        const decisions = await query.exec();

        // חישוב מטריקות של השיחה
        const conversationMetrics = {
            totalMessages: decisions.length,
            decisionFlow: decisions.map(d => ({
                messageIndex: d.messageIndex,
                decision: d.decision,
                confidence: d.confidence
            })),
            avgConfidence: decisions.reduce((sum, d) => sum + d.confidence, 0) / decisions.length || 0,
            transitions: decisions.reduce((acc, decision, index) => {
                if (index > 0) {
                    const prev = decisions[index - 1];
                    if (prev.decision !== decision.decision) {
                        acc.push({
                            from: prev.decision,
                            to: decision.decision,
                            atMessage: decision.messageIndex
                        });
                    }
                }
                return acc;
            }, [])
        };

        res.json({
            success: true,
            decisions,
            conversationId,
            metrics: conversationMetrics
        });

    } catch (error) {
        console.error('שגיאה בקבלת החלטות שיחה:', error);
        res.status(500).json({
            success: false,
            error: 'שגיאה בשרת',
            message: error.message
        });
    }
}

/**
 * חיפוש החלטות לפי קריטריונים
 */
async function searchDecisions(req, res) {
    try {
        const { ensureMongooseConnection } = await import('../modules/mongooseConnect.js');
        const connected = await ensureMongooseConnection();

        if (!connected) {
            return res.status(503).json({
                success: false,
                error: 'מסד הנתונים לא זמין'
            });
        }

        const { default: AgentDecision } = await import('../models/AgentDecision.js');
        const {
            decision,
            userId,
            minConfidence,
            maxConfidence,
            minCriteria,
            maxCriteria,
            hasEmotionalDisclosure,
            hasExplicitHelpRequest,
            stepTransition,
            fromDate,
            toDate,
            limit = 50,
            page = 1
        } = req.query;

        // בניית query
        const query = {};

        if (decision) query.decision = decision;
        if (userId) query.userId = userId;
        if (stepTransition) query.stepTransition = stepTransition;

        if (minConfidence || maxConfidence) {
            query.confidence = {};
            if (minConfidence) query.confidence.$gte = parseFloat(minConfidence);
            if (maxConfidence) query.confidence.$lte = parseFloat(maxConfidence);
        }

        if (minCriteria || maxCriteria) {
            query.criteriaCount = {};
            if (minCriteria) query.criteriaCount.$gte = parseInt(minCriteria);
            if (maxCriteria) query.criteriaCount.$lte = parseInt(maxCriteria);
        }

        if (hasEmotionalDisclosure === 'true') {
            query['criteriaAnalysis.emotionalDisclosure'] = true;
        }

        if (hasExplicitHelpRequest === 'true') {
            query.explicitHelpRequest = true;
        }

        if (fromDate || toDate) {
            query.timestamp = {};
            if (fromDate) query.timestamp.$gte = new Date(fromDate);
            if (toDate) query.timestamp.$lte = new Date(toDate);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [decisions, totalCount] = await Promise.all([
            AgentDecision.find(query)
                .sort({ timestamp: -1 })
                .limit(parseInt(limit))
                .skip(skip)
                .exec(),
            AgentDecision.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: {
                decisions,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalCount / parseInt(limit)),
                    totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('שגיאה בחיפוש החלטות:', error);
        res.status(500).json({
            success: false,
            error: 'שגיאה בשרת',
            message: error.message
        });
    }
}

/**
 * קבלת דו"ח מפורט לניתוח ביצועים
 */
async function getPerformanceReport(req, res) {
    try {
        const { ensureMongooseConnection } = await import('../modules/mongooseConnect.js');
        const connected = await ensureMongooseConnection();

        if (!connected) {
            return res.status(503).json({
                success: false,
                error: 'מסד הנתונים לא זמין'
            });
        }

        const { default: AgentDecision } = await import('../models/AgentDecision.js');
        const { timeframe = 30, userId } = req.query;

        const since = new Date();
        since.setDate(since.getDate() - parseInt(timeframe));

        const matchCondition = { timestamp: { $gte: since } };
        if (userId) matchCondition.userId = userId;

        // דו"ח מפורט
        const [
            dailyStats,
            confidenceDistribution,
            criteriaEffectiveness,
            problemPatterns
        ] = await Promise.all([
            // סטטיסטיקות יומיות
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $group: {
                        _id: {
                            date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
                            decision: '$decision'
                        },
                        count: { $sum: 1 },
                        avgConfidence: { $avg: '$confidence' }
                    }
                },
                { $sort: { '_id.date': 1 } }
            ]),

            // התפלגות רמות ביטחון
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $bucket: {
                        groupBy: '$confidence',
                        boundaries: [0, 0.3, 0.5, 0.7, 0.9, 1.0],
                        default: 'high',
                        output: {
                            count: { $sum: 1 },
                            avgCriteria: { $avg: '$criteriaCount' }
                        }
                    }
                }
            ]),

            // יעילות קריטריונים
            AgentDecision.aggregate([
                { $match: { ...matchCondition, decision: 'investigator' } },
                {
                    $group: {
                        _id: '$criteriaCount',
                        count: { $sum: 1 },
                        successfulTransitions: {
                            $sum: { $cond: ['$transitionReady', 1, 0] }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // דפוסי בעיות (ביטחון נמוך, התנגדות, בלבול)
            AgentDecision.aggregate([
                { $match: matchCondition },
                {
                    $group: {
                        _id: null,
                        lowConfidenceRate: {
                            $avg: { $cond: [{ $lt: ['$confidence', 0.5] }, 1, 0] }
                        },
                        confusionRate: {
                            $avg: { $cond: ['$confusionOrResistance', 1, 0] }
                        },
                        emergencyEmotionsRate: {
                            $avg: { $cond: ['$newEmotionalIssues', 1, 0] }
                        }
                    }
                }
            ])
        ]);

        res.json({
            success: true,
            data: {
                timeframe: parseInt(timeframe),
                dailyStats,
                confidenceDistribution,
                criteriaEffectiveness,
                problemPatterns: problemPatterns[0] || {},
                generatedAt: new Date()
            }
        });

    } catch (error) {
        console.error('שגיאה בדו"ח ביצועים:', error);
        res.status(500).json({
            success: false,
            error: 'שגיאה בשרת',
            message: error.message
        });
    }
}

export {
    getDecisionStatistics,
    getConversationDecisions,
    searchDecisions,
    getPerformanceReport
};
