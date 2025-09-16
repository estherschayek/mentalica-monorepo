import { MongoClient } from 'mongodb';
import {
    getUserProfile,
    updateUserProfile,
    updateConversationSummary
} from './conversationStore.js';

// משתני הסביבה נטענים כבר ב-index.js

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mentalica';
const dbName = process.env.MONGODB_DB || 'mentalica';
const collectionName = 'summaries'; // Legacy collection

let client;
let collection;

export async function connectMongo() {
    if (!client) {
        client = new MongoClient(uri, { useUnifiedTopology: true });
        await client.connect();
        collection = client.db(dbName).collection(collectionName);
    }
    return collection;
}

// Legacy support - מתעדכן לפי המערכת החדשה
export async function saveSummary(userId, summaryData) {
    console.warn('⚠️ saveSummary הוא legacy - מומלץ להשתמש ב-conversationStore');

    const col = await connectMongo();
    await col.updateOne(
        { userId },
        {
            $set: {
                userId,
                ...summaryData,
                updatedAt: new Date(),
                _legacy: true // סימון שזה נתון legacy
            }
        },
        { upsert: true }
    );

    // עדכון הפרופיל החדש בהקבלה
    try {
        await updateUserProfile(userId, {
            lastActive: new Date(),
            'therapeuticTracking.dominantEmotions': summaryData.dominant_emotion ? [summaryData.dominant_emotion] : [],
            'therapeuticTracking.chronicTopics': summaryData.main_topics || [],
            totalConversations: summaryData.session_count || 0
        });
    } catch (error) {
        console.warn('לא ניתן לעדכן פרופיל חדש:', error.message);
    }
}

export async function getSummary(userId) {
    try {
        // קודם ננסה לקבל מהמערכת החדשה
        const profile = await getUserProfile(userId);
        if (profile && !profile._legacy) {
            // המרה מהפרופיל החדש לפורמט הישן
            return {
                userId,
                // נתונים מהמעקב הטיפולי
                dominant_emotion: profile.profile.therapeuticTracking?.dominantEmotions?.[0] || '',
                main_topics: profile.profile.therapeuticTracking?.chronicTopics || [],

                // מידע אישי כללי
                personal_info: profile.profile.personalInfo || {},

                // מעקב טיפולי מורחב
                therapeutic_tracking: profile.profile.therapeuticTracking || {},

                // שדות legacy
                emotion_keywords: [], // יצטרך להתמלא מהשיחות
                questions_asked: [], // legacy
                notable_user_responses: [], // legacy

                // נתונים סטטיסטיים
                conversation_count: profile.profile.totalMessages || 0,
                session_count: profile.profile.totalConversations || 0,
                last_updated: profile.profile.lastActive?.toISOString(),
                last_session_end: null,
                current_session: null // יטופל בפונקציות חדשות
            };
        }
    } catch (error) {
        console.warn('לא ניתן לגשת למערכת חדשה, חוזר ל-legacy:', error.message);
    }

    // fallback למערכת הישנה
    const col = await connectMongo();
    const doc = await col.findOne({ userId });
    if (!doc) return null;

    // הסרת המטאדטה של MongoDB
    const { _id, updatedAt, ...summary } = doc;
    return summary;
}

export async function deleteSummary(userId) {
    const col = await connectMongo();
    await col.deleteOne({ userId });
}

// פונקציות חדשות לניהול מידע מורחב

/**
 * עדכון מידע אישי של המשתמש
 */
export async function updatePersonalInfo(userId, personalInfo) {
    try {
        await updateUserProfile(userId, {
            'personalInfo.age': personalInfo.age,
            'personalInfo.maritalStatus': personalInfo.maritalStatus,
            'personalInfo.occupation': personalInfo.occupation,
            'personalInfo.location': personalInfo.location,
            'personalInfo.hasChildren': personalInfo.hasChildren,
            'personalInfo.livingArrangement': personalInfo.livingArrangement,
            'personalInfo.backgroundNotes': personalInfo.backgroundNotes
        });
        console.log(`👤 מידע אישי עודכן עבור משתמש ${userId}`);
    } catch (error) {
        console.error('שגיאה בעדכון מידע אישי:', error);
        throw error;
    }
}

/**
 * עדכון מעקב טיפולי
 */
export async function updateTherapeuticTracking(userId, trackingData) {
    try {
        const updateFields = {};
        Object.keys(trackingData).forEach(key => {
            updateFields[`therapeuticTracking.${key}`] = trackingData[key];
        });

        await updateUserProfile(userId, updateFields);
        console.log(`🧠 מעקב טיפולי עודכן עבור משתמש ${userId}`);
    } catch (error) {
        console.error('שגיאה בעדכון מעקב טיפולי:', error);
        throw error;
    }
}

/**
 * קבלת תקציר מורחב עם כל הנתונים החדשים
 */
export async function getExtendedSummary(userId) {
    try {
        const profile = await getUserProfile(userId);
        if (!profile) return null;

        return {
            userId,
            // מידע אישי
            personalInfo: profile.profile.personalInfo || {},

            // מעקב טיפולי
            therapeuticTracking: profile.profile.therapeuticTracking || {},

            // נתונים סטטיסטיים
            statistics: {
                totalConversations: profile.profile.totalConversations || 0,
                totalMessages: profile.profile.totalMessages || 0,
                lastActive: profile.profile.lastActive
            },

            // נתונים טכניים
            preferences: profile.preferences || {},
            conversationHistory: profile.conversationHistory || []
        };
    } catch (error) {
        console.error('שגיאה בקבלת תקציר מורחב:', error);
        throw error;
    }
}

/**
 * עדכון רקע בעיה בשיחה ספציפית
 */
export async function updateIssueBackground(conversationId, issueData) {
    try {
        const updateFields = {};
        Object.keys(issueData).forEach(key => {
            updateFields[`summary.currentIssue.${key}`] = issueData[key];
        });

        await updateConversationSummary(conversationId, { currentIssue: issueData });
        console.log(`📝 רקע בעיה עודכן עבור שיחה ${conversationId}`);
    } catch (error) {
        console.error('שגיאה בעדכון רקע בעיה:', error);
        throw error;
    }
}
