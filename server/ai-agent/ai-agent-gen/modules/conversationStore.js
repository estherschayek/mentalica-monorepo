// backend/modules/conversationStore.js
import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

// משתני הסביבה נטענים כבר ב-index.js

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mentalica';
const dbName = process.env.MONGODB_DB || 'mentalica';

let client;
let db;
let isMongoAvailable = false;
let keepAliveInterval = null;
// Fallback: זיכרון זמני אם מונגו לא זמין
let memoryStore = {
    conversations: new Map(),
    userProfiles: new Map()
};

export async function connectMongo(forceReconnect = false) {
    try {
      // אם אין חיבור פעיל או שמבקשים חיבור מחדש
      if (!client || !db || forceReconnect) {
        console.log('📡 מנסה להתחבר מחדש למונגו...');
  
        // סוגר חיבור קודם אם קיים
        if (client) {
          await client.close().catch(() => {});
        }
  
        // יוצר לקוח חדש
        client = new MongoClient(uri, {
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 5000
        });
  
        // מנסה להתחבר
        await client.connect();
        db = client.db(dbName);
        isMongoAvailable = true;
        console.log('✅ התחברות למונגו הצליחה');
  
        // מתחיל מנגנון keep-alive רק פעם אחת
        if (!keepAliveInterval) {
          console.log('🕐 מפעיל מנגנון שמירת חיבור (keep-alive)');
          keepAliveInterval = setInterval(async () => {
            try {
              if (db) {
                await db.command({ ping: 1 });
                console.log('✅ MongoDB connection is alive');
              } else {
                console.warn('⚠️ db לא מוגדר, מנסה להתחבר מחדש...');
                await connectMongo(true);
              }
            } catch (err) {
              console.warn('⚠️ איבדנו חיבור למונגו, מנסה להתחבר מחדש...', err.message);
              await connectMongo(true);
            }
          }, 300000); // כל 5 דקות
        }
      } else {
        // אם כבר יש חיבור, בודק תקינות
        await db.command({ ping: 1 });
      }
  
      return db;
    } catch (error) {
      console.error('❌ שגיאה בחיבור למונגו:', error.message);
      isMongoAvailable = false;
      db = null;
      client = null;
      return null;
    }
  }
  
// export async function connectMongo() {
//     if (!client && isMongoAvailable) {
//         try {
//             console.log('📡 מתחבר למונגו...');
//             console.log(`🔗 URI: ${uri}`);
//             const startTime = Date.now();
//             client = new MongoClient(uri, {
//                 useUnifiedTopology: true,
//                 serverSelectionTimeoutMS: 6000,
//                 connectTimeoutMS: 6000
//             });
//             await client.connect();
//             db = client.db(dbName);
//             const duration = Date.now() - startTime;
//             console.log(`✅ חיבור למונגו הושלם (${duration}ms)`);
//         } catch (error) {
//             console.error('❌ שגיאה בחיבור למונגו:', error.message);
//             console.error('❌ Stack:', error.stack);
//             console.log('⚠️ המערכת תעבוד במצב זיכרון (ללא שמירת נתונים קבועים)');
//             isMongoAvailable = false;
//             client = null;
//             db = null;
//         }
//     } else if (client && db) {
//         // בדיקת חיבור קיים
//         try {
//             await db.command({ ping: 1 });
//             console.log('✅ חיבור למונגו עדיין פעיל');
//         } catch (error) {
//             console.error('❌ איבדנו חיבור למונגו:', error.message);
//             isMongoAvailable = false;
//             client = null;
//             db = null;
//         }
//     }
//     return db;
// }

// פונקציה נפרדת לבדיקת זמינות המונגו
export async function isMongoConnected() {
    if (!isMongoAvailable || !client || !db) {
        console.log('⚠️ isMongoConnected: לא מחובר למסד');
        return false;
    }
    try {
        await db.command({ ping: 1 });
        return true;
    } catch (error) {
        console.error('⚠️ isMongoConnected: איבדנו חיבור למסד:', error.message);
        return false;
    }
}

// Collections
async function getConversationsCollection() {
    try {
        const database = await connectMongo();
        if (!database) {
            throw new Error('Database connection is not available');
        }
        return database.collection('conversations');
    } catch (error) {
        console.error('❌ שגיאה בגישה לקולקצית השיחות:', error.message);
        throw error;
    }
}

async function getUserProfilesCollection() {
    try {
        const database = await connectMongo();
        if (!database) {
            throw new Error('Database connection is not available');
        }
        return database.collection('user_profiles');
    } catch (error) {
        console.error('❌ שגיאה בגישה לקולקצית הפרופילים:', error.message);
        throw error;
    }
}

// ==================== CONVERSATION MANAGEMENT ====================

/**
 * יצירת שיחה חדשה
 */
// תיקון: אם אין userId, זרוק שגיאה ולא תיצור שיחה
export async function createNewConversation(userId, title = null) {
    if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
        console.error(`[conversationStore] ניסיון ליצור שיחה עם מזהה משתמש לא תקין:`, userId);
        throw new Error('מזהה משתמש לא תקין ביצירת שיחה חדשה');
    }

    try {
        const conversationId = uuidv4();
        const now = new Date();

        const conversation = {
            conversationId,
            userId,
            title: title || `שיחה חדשה - ${now.toLocaleDateString('he-IL')}`,
            createdAt: now,
            lastAccessedAt: now,
            status: 'active',
            messages: [],
            summary: {
                // תקציר השיחה
                dominantEmotion: null,
                mainTopics: [],
                keyInsights: [],
                messageCount: 0,

                // רקע על הבעיה הספציפית בשיחה זו
                currentIssue: {
                    primaryProblem: "",
                    problemDuration: null,
                    severity: null,
                    triggers: [],
                    copingStrategies: [],
                    previousTreatments: [],
                    goals: [],
                    progressMarkers: [],
                    sessionBackground: ""
                }
            },
            metadata: {
                totalProcessingTime: 0,
                averageResponseTime: 0,
                emotionProgression: []
            }
        };

        const collection = await getConversationsCollection();
        await collection.insertOne(conversation);

        // עדכון פרופיל המשתמש
        await updateUserProfile(userId, {
            lastConversationId: conversationId,
            lastActive: now
        });

        console.log(`✅ נוצרה שיחה חדשה: ${conversationId} עבור משתמש ${userId}`);
        return conversationId;
    } catch (error) {
        console.error('שגיאה ביצירת שיחה חדשה:', error);
        throw error;
    }
}

/**
 * הוספת הודעה לשיחה
 */
export async function addMessageToConversation(conversationId, messageData) {
    try {
        const messageId = uuidv4();
        const timestamp = new Date();

        // שמירה מלאה של metadata כולל step וכל שדה נוסף
        const message = {
            id: messageId,
            timestamp,
            type: messageData.type, // 'user' | 'agent'
            content: messageData.content,
            metadata: {
                emotion: messageData.emotion || null,
                topics: messageData.topics || [],
                aiModel: messageData.aiModel || null,
                vectorSearchResults: messageData.vectorSearchResults || [],
                processingTime: messageData.processingTime || 0,
                confidence: messageData.confidence || null,
                ...(messageData.metadata || {}) // הוספת כל שדה נוסף (כמו step)
            }
        };

        // לוג DEBUG - מה באמת נשמר
        console.log('[DEBUG] addMessageToConversation - message to save in DB:', JSON.stringify(message, null, 2));
        if (messageData.userMessageObj) {
            console.log('[DEBUG] userMessageObj:', JSON.stringify(messageData.userMessageObj, null, 2));
        }
        if (messageData.agentMessageObj) {
            console.log('[DEBUG] agentMessageObj:', JSON.stringify(messageData.agentMessageObj, null, 2));
        }
        if (messageData.debugObj) {
            console.log('[DEBUG] debugObj:', JSON.stringify(messageData.debugObj, null, 2));
        }

        if (!isMongoConnected()) {
            console.error('❌ addMessageToConversation: אין חיבור למונגו, לא ניתן לשמור הודעה');
            throw new Error('אין חיבור למסד הנתונים');
        }
        // שמירה במונגו
        const collection = await getConversationsCollection();

        // שליפת השיחה הנוכחית כדי לעדכן emotion ו-topics
        const currentConv = await collection.findOne({ conversationId });
        let allTopics = new Set(currentConv?.topics || []);
        // איסוף נושאים מכל ההודעות בשיחה + ההודעה הנוכחית
        if (currentConv?.messages) {
            currentConv.messages.forEach(msg => {
                if (Array.isArray(msg.metadata?.topics)) {
                    msg.metadata.topics.forEach(t => allTopics.add(t));
                }
            });
        }
        if (Array.isArray(message.metadata?.topics)) {
            message.metadata.topics.forEach(t => allTopics.add(t));
        }

        // עדכון הרגש האחרון
        const lastEmotion = message.metadata?.emotion || null;

        const result = await collection.updateOne(
            { conversationId },
            {
                $push: { messages: message },
                $set: {
                    lastAccessedAt: timestamp,
                    emotion: lastEmotion,
                    topics: Array.from(allTopics)
                },
                $inc: {
                    'summary.messageCount': 1
                }
            }
        );
        if (result.modifiedCount === 0) {
            console.error(`❌ addMessageToConversation: שיחה ${conversationId} לא נמצאה במסד`);
            throw new Error(`שיחה ${conversationId} לא נמצאה (mongo)`);
        }
        console.log(`📝 הודעה ${messageId} נוספה לשיחה ${conversationId}`);
        return messageId;
    } catch (error) {
        console.error('שגיאה בהוספת הודעה:', error);
        throw error;
    }
}

/**
 * קבלת שיחה מלאה
 */
export async function getConversation(conversationId) {
    try {
        const collection = await getConversationsCollection();
        const conversation = await collection.findOne({ conversationId });

        if (!conversation) {
            return null;
        }

        // עדכון זמן הגישה האחרון
        await collection.updateOne(
            { conversationId },
            { $set: { lastAccessedAt: new Date() } }
        );

        return conversation;
    } catch (error) {
        console.error('שגיאה בשליפת שיחה:', error);
        throw error;
    }
}

/**
 * קבלת רשימת שיחות של משתמש
 */
export async function getUserConversations(userId, limit = 20, offset = 0) {
    try {
        const collection = await getConversationsCollection();
        // נחזיר את כל התקציר (summary) + השדות emotion ו-topics
        const conversations = await collection
            .find({ userId })
            .sort({ lastAccessedAt: -1 })
            .skip(offset)
            .limit(limit)
            .project({
                conversationId: 1,
                title: 1,
                createdAt: 1,
                lastAccessedAt: 1,
                status: 1,
                summary: 1, // מחזיר את כל התקציר
                emotion: 1, // רגש אחרון שזוהה
                topics: 1   // כל הנושאים בשיחה
            })
            .toArray();

        return conversations;
    } catch (error) {
        console.error('שגיאה בשליפת שיחות משתמש:', error);
        throw error;
    }
}

/**
 * עדכון תקציר שיחה
 */
export async function updateConversationSummary(conversationId, summaryUpdate) {
    try {
        const collection = await getConversationsCollection();
        const updateFields = {};

        Object.keys(summaryUpdate).forEach(key => {
            updateFields[`summary.${key}`] = summaryUpdate[key];
        });

        await collection.updateOne(
            { conversationId },
            { $set: updateFields }
        );

        console.log(`📊 תקציר עודכן עבור שיחה ${conversationId}`);
    } catch (error) {
        console.error('שגיאה בעדכון תקציר שיחה:', error);
        throw error;
    }
}

/**
 * סיום שיחה
 */
export async function completeConversation(conversationId, finalSummary = null) {
    try {
        const collection = await getConversationsCollection();
        const updateData = {
            status: 'completed',
            completedAt: new Date()
        };

        if (finalSummary) {
            Object.keys(finalSummary).forEach(key => {
                updateData[`summary.${key}`] = finalSummary[key];
            });
        }

        await collection.updateOne(
            { conversationId },
            { $set: updateData }
        );

        console.log(`✅ שיחה ${conversationId} הושלמה`);
    } catch (error) {
        console.error('שגיאה בסיום שיחה:', error);
        throw error;
    }
}

/**
 * עדכון שלב שיחה
 */
export async function updateConversationStage(conversationId, stage) {
    if (isMongoAvailable && db) {
        await db.collection('conversations').updateOne(
            { id: conversationId },
            { $set: { stage } }
        );
    } else {
        // עדכון בזיכרון זמני
        const conv = memoryStore.conversations.get(conversationId);
        if (conv) {
            conv.stage = stage;
            memoryStore.conversations.set(conversationId, conv);
        }
    }
}

// ==================== USER PROFILE MANAGEMENT ====================

/**
 * קבלת או יצירת פרופיל משתמש
 */
export async function getUserProfile(userId) {
    try {
        const collection = await getUserProfilesCollection();
        let profile = await collection.findOne({ userId });

        if (!profile) {
            // יצירת פרופיל חדש
            profile = {
                userId,
                createdAt: new Date(),
                profile: {
                    // נתונים טכניים
                    totalConversations: 0,
                    totalMessages: 0,
                    lastActive: new Date(),

                    // מידע אישי כללי
                    personalInfo: {
                        age: null,
                        maritalStatus: null,
                        occupation: null,
                        location: null,
                        hasChildren: null,
                        livingArrangement: null,
                        backgroundNotes: ""
                    },

                    // מעקב טיפולי כללי
                    therapeuticTracking: {
                        dominantEmotions: [],
                        chronicTopics: [],
                        therapeuticProgress: "",
                        emotionalPatterns: [],
                        behavioralChanges: [],
                        cognitiveShifts: [],
                        relationshipDynamics: [],
                        lifeEvents: []
                    }
                },
                conversationHistory: [],
                preferences: {
                    language: 'he',
                    responseStyle: 'empathetic',
                    privacyLevel: 'standard'
                },
                statistics: {
                    averageSessionLength: 0,
                    longestSession: 0,
                    mostActiveTimeOfDay: null,
                    emotionalTrends: []
                }
            };

            await collection.insertOne(profile);
            console.log(`👤 נוצר פרופיל חדש למשתמש ${userId}`);
        }

        return profile;
    } catch (error) {
        console.error('שגיאה בשליפת פרופיל משתמש:', error);
        throw error;
    }
}

/**
 * עדכון פרופיל משתמש
 */
export async function updateUserProfile(userId, updates) {
    try {
        const collection = await getUserProfilesCollection();
        const updateFields = {};

        Object.keys(updates).forEach(key => {
            if (key.includes('.')) {
                updateFields[key] = updates[key];
            } else {
                updateFields[`profile.${key}`] = updates[key];
            }
        });

        await collection.updateOne(
            { userId },
            {
                $set: updateFields,
                $setOnInsert: { userId, createdAt: new Date() }
            },
            { upsert: true }
        );

        console.log(`👤 פרופיל עודכן עבור משתמש ${userId}`);
    } catch (error) {
        console.error('שגיאה בעדכון פרופיל:', error);
        throw error;
    }
}

/**
 * הוספת שיחה להיסטוריה של המשתמש
 */
export async function addConversationToHistory(userId, conversationId) {
    try {
        const collection = await getUserProfilesCollection();
        await collection.updateOne(
            { userId },
            {
                $addToSet: { conversationHistory: conversationId },
                $inc: { 'profile.totalConversations': 1 },
                $set: { 'profile.lastActive': new Date() }
            }
        );

        console.log(`📚 שיחה ${conversationId} נוספה להיסטוריה של ${userId}`);
    } catch (error) {
        console.error('שגיאה בהוספת שיחה להיסטוריה:', error);
        throw error;
    }
}

/**
 * מחיקת פרופיל משתמש וכל השיחות שלו
 */
export async function deleteUserProfile(userId) {
    try {
        const conversationsCol = await getConversationsCollection();
        const profilesCol = await getUserProfilesCollection();

        // מחיקת כל השיחות של המשתמש
        const conversationsResult = await conversationsCol.deleteMany({ userId: userId });

        // מחיקת הפרופיל
        const profileResult = await profilesCol.deleteOne({ userId: userId });

        console.log(`🗑️ נמחק פרופיל משתמש ${userId}: ${conversationsResult.deletedCount} שיחות, ${profileResult.deletedCount} פרופיל`);

        return {
            deletedConversations: conversationsResult.deletedCount,
            deletedProfile: profileResult.deletedCount
        };
    } catch (error) {
        console.error('שגיאה במחיקת פרופיל משתמש:', error);
        throw error;
    }
}

// ==================== ANALYTICS & INSIGHTS ====================

/**
 * חישוב תובנות אישיות למשתמש
 */
export async function generateUserInsights(userId) {
    try {
        const profile = await getUserProfile(userId);
        const conversations = await getUserConversations(userId, 10); // 10 שיחות אחרונות

        const insights = {
            emotionalPatterns: [],
            topicTrends: [],
            progressIndicators: [],
            recommendations: []
        };

        // ניתוח דפוסי רגש
        const emotionCounts = {};
        conversations.forEach(conv => {
            if (conv.summary.dominantEmotion) {
                emotionCounts[conv.summary.dominantEmotion] =
                    (emotionCounts[conv.summary.dominantEmotion] || 0) + 1;
            }
        });

        insights.emotionalPatterns = Object.entries(emotionCounts)
            .map(([emotion, count]) => ({ emotion, frequency: count }))
            .sort((a, b) => b.frequency - a.frequency);

        // ניתוח מגמות נושאים
        const topicCounts = {};
        conversations.forEach(conv => {
            conv.summary.mainTopics?.forEach(topic => {
                topicCounts[topic] = (topicCounts[topic] || 0) + 1;
            });
        });

        insights.topicTrends = Object.entries(topicCounts)
            .map(([topic, count]) => ({ topic, frequency: count }))
            .sort((a, b) => b.frequency - a.frequency);

        // המלצות
        if (insights.emotionalPatterns[0]?.emotion === 'anxious') {
            insights.recommendations.push('מומלץ לעבוד על טכניקות הרגעה ונשימה');
        }

        return insights;
    } catch (error) {
        console.error('שגיאה בחישוב תובנות:', error);
        throw error;
    }
}

/**
 * קבלת סטטיסטיקות כלליות
 */
export async function getSystemStatistics() {
    try {
        const conversationsCol = await getConversationsCollection();
        const profilesCol = await getUserProfilesCollection();

        const stats = {
            totalUsers: await profilesCol.countDocuments(),
            totalConversations: await conversationsCol.countDocuments(),
            activeConversations: await conversationsCol.countDocuments({ status: 'active' }),
            averageConversationLength: 0,
            topEmotions: [],
            topTopics: []
        };

        // חישוב אורך ממוצע של שיחה
        const avgResult = await conversationsCol.aggregate([
            { $group: { _id: null, avgLength: { $avg: '$summary.messageCount' } } }
        ]).toArray();

        if (avgResult.length > 0) {
            stats.averageConversationLength = Math.round(avgResult[0].avgLength);
        }

        return stats;
    } catch (error) {
        console.error('שגיאה בקבלת סטטיסטיקות:', error);
        throw error;
    }
}

// ==================== CLEANUP & MAINTENANCE ====================

/**
 * ניקוי שיחות ישנות (מעל 6 חודשים)
 */
export async function cleanupOldConversations(monthsOld = 6) {
    try {
        const collection = await getConversationsCollection();
        const cutoffDate = new Date();
        cutoffDate.setMonth(cutoffDate.getMonth() - monthsOld);

        const result = await collection.deleteMany({
            status: 'completed',
            completedAt: { $lt: cutoffDate }
        });

        console.log(`🧹 נוקו ${result.deletedCount} שיחות ישנות`);
        return result.deletedCount;
    } catch (error) {
        console.error('שגיאה בניקוי שיחות ישנות:', error);
        throw error;
    }
}

/**
 * יצירת אינדקסים לביצועים טובים יותר
 */
export async function createIndexes() {
    try {
        console.log('🔍 יוצר אינדקסים...');

        // וידוא חיבור למונגו
        await connectMongo();

        // בדיקה אם החיבור בפועל הצליח
        if (!isMongoConnected()) {
            console.log('⚠️ אין חיבור למונגו - מדלג על יצירת אינדקסים');
            return false;
        }

        const conversationsCol = await getConversationsCollection();
        const profilesCol = await getUserProfilesCollection();

        // אינדקסים לשיחות
        await conversationsCol.createIndex({ userId: 1, lastAccessedAt: -1 });
        await conversationsCol.createIndex({ conversationId: 1 }, { unique: true });
        await conversationsCol.createIndex({ status: 1 });
        await conversationsCol.createIndex({ createdAt: 1 });

        // אינדקסים לפרופילים
        await profilesCol.createIndex({ userId: 1 }, { unique: true });
        await profilesCol.createIndex({ 'profile.lastActive': -1 });

        console.log('✅ אינדקסים נוצרו בהצלחה');
        return true;
    } catch (error) {
        console.error('❌ שגיאה ביצירת אינדקסים:', error.message);
        // לא נזרוק שגיאה כי זה לא צריך לעצור את השרת
        console.log('⚠️ המערכת תמשיך לפעול ללא אינדקסים');
        return false;
    }
}
