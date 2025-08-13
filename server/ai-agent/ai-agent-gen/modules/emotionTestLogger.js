/**
 * מפיק דוח session לפי מזהה
 */
export async function generateSessionReport(sessionId, userId) {
    // חיפוש במסד נתונים
    if (testLogsCollection) {
        const sessionLog = await testLogsCollection.findOne({ sessionId, userId, logType: 'session' });
        if (sessionLog) return sessionLog;
    }

    // חיפוש בקבצים
    const logsDir = path.join(process.cwd(), 'logs', 'emotion_tests');
    const files = await fs.readdir(logsDir);
    for (const file of files) {
        if (file.startsWith('session_analysis_')) {
            const log = await fs.readJSON(path.join(logsDir, file));
            if (log.sessionId === sessionId && log.userId === userId) {
                return log;
            }
        }
    }
    throw new Error('לא נמצא דוח session מתאים');
}
// backend/modules/emotionTestLogger.js
// ================================================
// 📊 Advanced Test Logger for Emotion Analysis
// ================================================
// 
// 🎯 מאפיינים:
// • שמירה למסד נתונים MongoDB
// • יצוא לקבצי JSON מתוארכים
// • מטריקות ביצועים מפורטות
// • ניתוח סטטיסטי של התוצאות
// • דוחות ביצועים אוטומטיים
//

import { MongoClient } from 'mongodb';
import fs from 'fs-extra';
import path from 'path';

// =============== DATABASE CONNECTION ===============

let mongoClient = null;
let testLogsCollection = null;

async function connectToMongo() {
    try {
        if (!process.env.MONGODB_URI && !process.env.MONGO_URI) {
            console.warn('⚠️ MongoDB URI לא הוגדר - תעבד במצב קבצים בלבד');
            return false;
        }

        const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/mentalica';
        mongoClient = new MongoClient(uri);
        await mongoClient.connect();

        const db = mongoClient.db('mentalica');
        testLogsCollection = db.collection('emotion_test_logs');

        console.log('✅ מחובר למסד נתונים לשמירת בדיקות');
        return true;
    } catch (error) {
        console.warn('⚠️ לא ניתן להתחבר למסד נתונים:', error.message);
        return false;
    }
}

// =============== LOG STRUCTURE ===============

/**
 * יוצר מבנה בדיקה סטנדרטי
 */
function createTestLogEntry(testType, testData, result, executionTime) {
    return {
        // מזהים
        testId: generateTestId(),
        timestamp: new Date(),
        dateString: new Date().toISOString().split('T')[0], // YYYY-MM-DD
        timeString: new Date().toLocaleTimeString('he-IL'),

        // מידע בדיקה
        testType: testType, // 'single', 'batch', 'comparison', 'performance'
        testVersion: '1.0.0',
        environment: process.env.NODE_ENV || 'development',

        // נתוני קלט
        input: {
            message: testData.message || testData.text,
            expectedEmotion: testData.expected || testData.expectedEmotion,
            category: testData.category || 'general',
            language: 'hebrew'
        },

        // תוצאות
        output: {
            detectedEmotion: result.dominant_emotion,
            confidence: result.confidence,
            intensity: result.emotion_intensity,
            urgencyLevel: result.urgency_level,
            riskAssessment: result.risk_assessment,
            topics: result.topics || [],
            keywords: result.keywords || [],
            therapeuticNeeds: result.therapeutic_needs || [],
            source: result.source || 'unknown'
        },

        // מטריקות ביצועים
        performance: {
            executionTimeMs: executionTime,
            analysisDetails: result.analysis_details || {},
        },

        // הערכת דיוק
        accuracy: {
            isCorrect: isResultCorrect(testData.expected, result.dominant_emotion),
            confidenceLevel: categorizeConfidence(result.confidence),
            riskLevelAppropriate: assessRiskLevel(testData.message, result.risk_assessment)
        },

        // מטא-דאטה
        metadata: {
            systemLoad: process.memoryUsage(),
            nodeVersion: process.version,
            platform: process.platform
        }
    };
}

/**
 * יוצר ID ייחודי לבדיקה
 */
function generateTestId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `test_${timestamp}_${random}`;
}

/**
 * בודק אם התוצאה נכונה
 */
function isResultCorrect(expected, detected) {
    if (!expected || !detected) return false;

    // התאמות מיוחדות
    const emotionMappings = {
        'יאוש': ['יאוש', 'עצוב'], // יאוש יכול להיזהות כעצוב
        'חיובי': ['חיובי', 'שמח'], // שמח = חיובי
        'חרד': ['חרד', 'עצבני'], // עצבנות = חרדה
    };

    if (emotionMappings[expected]) {
        return emotionMappings[expected].includes(detected);
    }

    return expected === detected;
}

/**
 * מקטלג רמת ביטחון
 */
function categorizeConfidence(confidence) {
    if (confidence >= 0.9) return 'very_high';
    if (confidence >= 0.7) return 'high';
    if (confidence >= 0.5) return 'medium';
    if (confidence >= 0.3) return 'low';
    return 'very_low';
}

/**
 * מעריך האם רמת הסיכון מתאימה
 */
function assessRiskLevel(message, riskAssessment) {
    const lowerMessage = message.toLowerCase();

    // מילות סיכון קריטיות
    const criticalWords = ['למות', 'התאבדות', 'לא רוצה לחיות', 'לגמור את זה'];
    const highRiskWords = ['יאוש', 'חסר תקווה', 'אין טעם'];

    const hasCritical = criticalWords.some(word => lowerMessage.includes(word));
    const hasHighRisk = highRiskWords.some(word => lowerMessage.includes(word));

    if (hasCritical && riskAssessment === 'critical') return true;
    if (hasHighRisk && ['high', 'critical'].includes(riskAssessment)) return true;
    if (!hasCritical && !hasHighRisk && ['none', 'medium'].includes(riskAssessment)) return true;

    return false;
}

// =============== LOGGING FUNCTIONS ===============

/**
 * רושם בדיקה יחידה
 */

export async function logSingleTest(testData, result, executionTime) {
    const logEntry = createTestLogEntry('single', testData, result, executionTime);
    await saveToMongoDB(logEntry);
    await saveToFile(logEntry, 'single_tests');
    return logEntry.testId;
}

/**
 * רושם ניתוח session מלא
 */
export async function logSessionAnalysis(sessionAnalysis) {
    // שמירה למסד נתונים
    await saveToMongoDB({
        ...sessionAnalysis,
        logType: 'session',
        timestamp: new Date()
    });

    // שמירה לקובץ
    await saveToFile(sessionAnalysis, 'session_analysis');
    return sessionAnalysis.sessionId || null;
}

/**
 * רושם סדרת בדיקות
 */
export async function logBatchTest(testResults, batchInfo = {}) {
    const batchId = generateTestId();
    const timestamp = new Date();

    // חישוב סטטיסטיקות
    const stats = calculateBatchStatistics(testResults);

    const batchLog = {
        batchId: batchId,
        timestamp: timestamp,
        dateString: timestamp.toISOString().split('T')[0],
        testType: 'batch',
        batchInfo: {
            name: batchInfo.name || 'Unnamed Batch',
            description: batchInfo.description || '',
            totalTests: testResults.length
        },
        statistics: stats,
        individualTests: testResults.map(test => test.testId || generateTestId()),
        environment: process.env.NODE_ENV || 'development'
    };

    // שמירה למסד נתונים
    await saveToMongoDB(batchLog);

    // שמירה לקובץ עם הבדיקות הפרטניות
    await saveToFile({
        batch: batchLog,
        tests: testResults
    }, 'batch_tests');

    console.log(`📊 נשמרה סדרת בדיקות: ${batchId}`);
    console.log(`✅ דיוק כללי: ${stats.accuracyRate.toFixed(1)}%`);
    console.log(`⏱️ זמן ממוצע: ${stats.averageExecutionTime.toFixed(0)}ms`);

    return batchId;
}

/**
 * חישוב סטטיסטיקות לסדרת בדיקות
 */
function calculateBatchStatistics(testResults) {
    const totalTests = testResults.length;
    const correctTests = testResults.filter(test => test.accuracy.isCorrect).length;
    const totalExecutionTime = testResults.reduce((sum, test) => sum + test.performance.executionTimeMs, 0);

    // התפלגות רגשות
    const emotionDistribution = {};
    const confidenceDistribution = {};
    const riskDistribution = {};

    testResults.forEach(test => {
        const emotion = test.output.detectedEmotion;
        const confidence = test.accuracy.confidenceLevel;
        const risk = test.output.riskAssessment;

        emotionDistribution[emotion] = (emotionDistribution[emotion] || 0) + 1;
        confidenceDistribution[confidence] = (confidenceDistribution[confidence] || 0) + 1;
        riskDistribution[risk] = (riskDistribution[risk] || 0) + 1;
    });

    return {
        accuracyRate: (correctTests / totalTests) * 100,
        totalTests: totalTests,
        correctTests: correctTests,
        incorrectTests: totalTests - correctTests,
        averageExecutionTime: totalExecutionTime / totalTests,
        totalExecutionTime: totalExecutionTime,
        averageConfidence: testResults.reduce((sum, test) => sum + test.output.confidence, 0) / totalTests,
        emotionDistribution: emotionDistribution,
        confidenceDistribution: confidenceDistribution,
        riskDistribution: riskDistribution,
        errorRate: ((totalTests - correctTests) / totalTests) * 100
    };
}

/**
 * שמירה למסד נתונים
 */
async function saveToMongoDB(logEntry) {
    try {
        if (!testLogsCollection) {
            const connected = await connectToMongo();
            if (!connected) return false;
        }

        await testLogsCollection.insertOne(logEntry);
        return true;
    } catch (error) {
        console.warn('⚠️ שגיאה בשמירה למסד נתונים:', error.message);
        return false;
    }
}

/**
 * שמירה לקובץ JSON מתוארך
 */
async function saveToFile(logEntry, category = 'general') {
    try {
        const logsDir = path.join(process.cwd(), 'logs', 'emotion_tests');
        await fs.ensureDir(logsDir);

        const date = new Date();
        const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD
        const timeString = date.toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS

        const filename = `${category}_${dateString}_${timeString}.json`;
        const filepath = path.join(logsDir, filename);

        // קובץ פרטני
        await fs.writeJSON(filepath, logEntry, { spaces: 2 });

        // עדכון קובץ ההיסטוריה היומית
        const dailyFilepath = path.join(logsDir, `daily_${dateString}.json`);
        let dailyLog = {};

        if (await fs.pathExists(dailyFilepath)) {
            dailyLog = await fs.readJSON(dailyFilepath);
        }

        if (!dailyLog.tests) dailyLog.tests = [];
        dailyLog.tests.push({
            timestamp: date,
            category: category,
            filename: filename,
            summary: extractSummary(logEntry)
        });

        await fs.writeJSON(dailyFilepath, dailyLog, { spaces: 2 });

        console.log(`💾 נשמר לקובץ: ${filename}`);
        return true;
    } catch (error) {
        console.error('❌ שגיאה בשמירה לקובץ:', error);
        return false;
    }
}

/**
 * מחלץ תקציר קצר לקובץ היומי
 */
function extractSummary(logEntry) {
    if (logEntry.batch) {
        // בדיקת batch
        return {
            type: 'batch',
            totalTests: logEntry.batch.batchInfo.totalTests,
            accuracyRate: logEntry.batch.statistics.accuracyRate,
            averageTime: logEntry.batch.statistics.averageExecutionTime
        };
    } else if (logEntry.logType === 'session' || logEntry.sessionId) {
        // ניתוח session
        return {
            type: 'session',
            sessionId: logEntry.sessionId,
            userId: logEntry.userId,
            dominantEmotion: logEntry.dominantEmotion,
            highestRisk: logEntry.highestRisk,
            emotionalStability: logEntry.emotionalStability,
            messageCount: logEntry.messageCount,
            recommendedActions: logEntry.recommendedActions || [],
            startTime: logEntry.startTime,
            endTime: logEntry.endTime
        };
    } else {
        // בדיקה יחידה
        return {
            type: 'single',
            emotion: logEntry.output?.detectedEmotion,
            confidence: logEntry.output?.confidence,
            isCorrect: logEntry.accuracy?.isCorrect,
            executionTime: logEntry.performance?.executionTimeMs
        };
    }
}

// =============== ANALYSIS AND REPORTING ===============

/**
 * מפיק דוח ביצועים מהנתונים השמורים
 */
export async function generatePerformanceReport(dateRange = 7) {
    try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - dateRange);

        let data = [];

        // נסה לקרוא מהמסד נתונים
        if (testLogsCollection) {
            const cursor = testLogsCollection.find({
                timestamp: { $gte: startDate }
            });
            data = await cursor.toArray();
        }

        // אם אין נתונים במסד נתונים, נסה לקרוא מקבצים
        if (data.length === 0) {
            data = await readFromFiles(dateRange);
        }

        if (data.length === 0) {
            console.log('📊 אין נתוני בדיקות לדוח');
            return null;
        }

        const report = analyzeTestData(data);

        // שמירת הדוח
        const reportPath = path.join(process.cwd(), 'logs', 'reports', `performance_report_${Date.now()}.json`);
        await fs.ensureDir(path.dirname(reportPath));
        await fs.writeJSON(reportPath, report, { spaces: 2 });

        console.log(`📊 דוח ביצועים נוצר: ${reportPath}`);
        printReportSummary(report);

        return report;

    } catch (error) {
        console.error('❌ שגיאה ביצירת דוח:', error);
        return null;
    }
}

/**
 * קריאת נתונים מקבצים (fallback)
 */
async function readFromFiles(days) {
    const data = [];
    const logsDir = path.join(process.cwd(), 'logs', 'emotion_tests');

    if (!await fs.pathExists(logsDir)) {
        return data;
    }

    for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];

        const dailyFile = path.join(logsDir, `daily_${dateString}.json`);
        if (await fs.pathExists(dailyFile)) {
            const dailyData = await fs.readJSON(dailyFile);
            if (dailyData.tests) {
                data.push(...dailyData.tests);
            }
        }
    }

    return data;
}

/**
 * מנתח נתוני בדיקות ומפיק תובנות
 */
function analyzeTestData(data) {
    const report = {
        reportDate: new Date(),
        period: `${data.length} tests`,
        summary: {},
        trends: {},
        recommendations: []
    };

    // בדיקות יחידות
    const singleTests = data.filter(test => test.testType === 'single');
    if (singleTests.length > 0) {
        const correctTests = singleTests.filter(test => test.accuracy?.isCorrect).length;
        report.summary.singleTests = {
            total: singleTests.length,
            accuracy: (correctTests / singleTests.length) * 100,
            averageConfidence: singleTests.reduce((sum, test) => sum + (test.output?.confidence || 0), 0) / singleTests.length,
            averageExecutionTime: singleTests.reduce((sum, test) => sum + (test.performance?.executionTimeMs || 0), 0) / singleTests.length
        };
    }

    // בדיקות batch
    const batchTests = data.filter(test => test.testType === 'batch');
    if (batchTests.length > 0) {
        report.summary.batchTests = {
            total: batchTests.length,
            averageAccuracy: batchTests.reduce((sum, test) => sum + (test.statistics?.accuracyRate || 0), 0) / batchTests.length,
            totalTestsRun: batchTests.reduce((sum, test) => sum + (test.batchInfo?.totalTests || 0), 0)
        };
    }

    // המלצות לשיפור
    if (report.summary.singleTests?.accuracy < 80) {
        report.recommendations.push('דיוק נמוך מ-80% - יש לשפר את מילון הרגשות');
    }

    if (report.summary.singleTests?.averageExecutionTime > 1000) {
        report.recommendations.push('זמן ביצוע ארוך - יש לבדוק אופטימיזציה');
    }

    if (report.summary.singleTests?.averageConfidence < 0.7) {
        report.recommendations.push('ביטחון נמוך - יש לשפר את אלגוריתמי הזיהוי');
    }

    return report;
}

/**
 * מדפיס תקציר דוח לקונסול
 */
function printReportSummary(report) {
    console.log('\n📊 ===== דוח ביצועים ===== 📊');

    if (report.summary.singleTests) {
        const single = report.summary.singleTests;
        console.log(`\n🔍 בדיקות יחידות:`);
        console.log(`   📊 סה"כ בדיקות: ${single.total}`);
        console.log(`   ✅ דיוק: ${single.accuracy.toFixed(1)}%`);
        console.log(`   🔒 ביטחון ממוצע: ${(single.averageConfidence * 100).toFixed(1)}%`);
        console.log(`   ⏱️ זמן ממוצע: ${single.averageExecutionTime.toFixed(0)}ms`);
    }

    if (report.summary.batchTests) {
        const batch = report.summary.batchTests;
        console.log(`\n📦 בדיקות Batch:`);
        console.log(`   📊 סה"כ batch: ${batch.total}`);
        console.log(`   ✅ דיוק ממוצע: ${batch.averageAccuracy.toFixed(1)}%`);
        console.log(`   🔢 סה"כ בדיקות: ${batch.totalTestsRun}`);
    }

    if (report.recommendations.length > 0) {
        console.log(`\n💡 המלצות לשיפור:`);
        report.recommendations.forEach((rec, i) => {
            console.log(`   ${i + 1}. ${rec}`);
        });
    }

    console.log('\n========================\n');
}

// =============== INITIALIZATION ===============

/**
 * אתחול המערכת
 */
export async function initializeTestLogger() {
    console.log('🚀 מאתחל מערכת רישום בדיקות...');

    // יצירת תיקיות
    const logsDir = path.join(process.cwd(), 'logs');
    const testLogsDir = path.join(logsDir, 'emotion_tests');
    const reportsDir = path.join(logsDir, 'reports');

    await fs.ensureDir(testLogsDir);
    await fs.ensureDir(reportsDir);

    // ניסיון התחברות למסד נתונים
    const mongoConnected = await connectToMongo();

    console.log('✅ מערכת רישום בדיקות מוכנה');
    console.log(`📁 קבצים יישמרו ב: ${testLogsDir}`);
    console.log(`📊 דוחות יישמרו ב: ${reportsDir}`);

    if (mongoConnected) {
        console.log('🗄️ מחובר למסד נתונים MongoDB');
    } else {
        console.log('📄 עובד במצב קבצים בלבד');
    }

    return {
        mongoConnected,
        testLogsDir,
        reportsDir
    };
}

export default {
    logSingleTest,
    logBatchTest,
    logSessionAnalysis,
    generatePerformanceReport,
    generateSessionReport,
    initializeTestLogger
};
