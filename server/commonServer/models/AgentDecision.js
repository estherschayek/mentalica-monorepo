const mongoose = require('mongoose');

/**
 * מודל לשמירת החלטות הסוכן המתאם בין הסוכנים
 * מאפשר מעקב, ניתוח ושיפור ההחלטות לאורך זמן
 */
const AgentDecisionSchema = new mongoose.Schema({
    // זיהוי ייחודי של השיחה והמשתמש
    conversationId: {
        type: String,
        required: true,
        index: true
    },
    userId: {
        type: String,
        index: true
    },
    messageIndex: {
        type: Number,
        required: true,
        default: 0
    },

    // תוכן ההודעה
    messageContent: {
        type: String,
        required: true
    },
    messageLength: {
        type: Number
    },

    // ההחלטה שהתקבלה
    decision: {
        type: String,
        required: true,
        enum: ['listener', 'investigator', 'advisor'],
        index: true
    },
    previousStep: {
        type: String,
        enum: ['listener', 'investigator', 'advisor', null]
    },
    stepTransition: {
        type: String,
        enum: ['stay', 'forward', 'backward']
    },

    // נימוקי ההחלטה
    reasoning: {
        type: String,
        required: true
    },
    confidence: {
        type: Number,
        min: 0,
        max: 1,
        default: 0.5
    },

    // ניתוח קריטריונים למעבר listener -> investigator
    criteriaAnalysis: {
        emotionalDisclosure: { type: Boolean, default: false },
        eventOrContext: { type: Boolean, default: false },
        opennessScore: { type: Boolean, default: false },
        readinessForGuidance: { type: Boolean, default: false },
        silenceOrExhaustion: { type: Boolean, default: false }
    },
    criteriaCount: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },

    // ניתוח רקע למעבר investigator -> advisor
    backgroundAnalysis: {
        timeInfo: { type: Boolean, default: false },
        contextInfo: { type: Boolean, default: false },
        frequencyInfo: { type: Boolean, default: false },
        triggersInfo: { type: Boolean, default: false },
        impactInfo: { type: Boolean, default: false }
    },
    backgroundSufficient: {
        type: Boolean,
        default: false
    },

    // מצבים מיוחדים
    explicitHelpRequest: {
        type: Boolean,
        default: false
    },
    newEmotionalIssues: {
        type: Boolean,
        default: false
    },
    confusionOrResistance: {
        type: Boolean,
        default: false
    },
    transitionReady: {
        type: Boolean,
        default: false
    },

    // ניתוח רגשי מקורי
    emotionAnalysis: {
        dominantEmotion: { type: String },
        emotionIntensity: { type: String },
        intent: { type: String },
        topics: [{ type: String }],
        urgencyLevel: { type: String },
        emotionConfidence: { type: Number, min: 0, max: 1 }
    },

    // מטאדטה
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    },
    processingTimeMs: {
        type: Number
    },

    // קשר לנתוני הקשר
    conversationContext: {
        messageCount: { type: Number },
        hasPersonalContext: { type: Boolean },
        hasPreviousConversations: { type: Boolean },
        hasProfessionalContext: { type: Boolean }
    }
}, {
    timestamps: true // יוסיף createdAt ו updatedAt אוטומטית
});

// אינדקסים מורכבים לחיפושים מהירים
AgentDecisionSchema.index({ conversationId: 1, messageIndex: 1 });
AgentDecisionSchema.index({ userId: 1, timestamp: -1 });
AgentDecisionSchema.index({ decision: 1, timestamp: -1 });

// מתודות סטטיות שימושיות לניתוח נתונים
AgentDecisionSchema.statics.getDecisionStats = function (timeframe = 7) {
    const since = new Date();
    since.setDate(since.getDate() - timeframe);

    return this.aggregate([
        { $match: { timestamp: { $gte: since } } },
        {
            $group: {
                _id: '$decision',
                count: { $sum: 1 },
                avgConfidence: { $avg: '$confidence' },
                avgCriteriaCount: { $avg: '$criteriaCount' }
            }
        },
        { $sort: { count: -1 } }
    ]);
};

AgentDecisionSchema.statics.getTransitionPatterns = function (userId = null, timeframe = 30) {
    const since = new Date();
    since.setDate(since.getDate() - timeframe);

    const matchCondition = { timestamp: { $gte: since } };
    if (userId) matchCondition.userId = userId;

    return this.aggregate([
        { $match: matchCondition },
        { $sort: { conversationId: 1, messageIndex: 1 } },
        {
            $group: {
                _id: '$conversationId',
                transitions: {
                    $push: {
                        step: '$decision',
                        messageIndex: '$messageIndex',
                        confidence: '$confidence'
                    }
                }
            }
        }
    ]);
};

module.exports = mongoose.model('AgentDecision', AgentDecisionSchema);
