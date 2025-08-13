import { MongoClient } from 'mongodb';
import { getUserProfile, updateUserProfile } from './conversationStore.js';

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
            dominant_emotion: summaryData.dominant_emotion,
            main_topics: summaryData.main_topics,
            session_count: summaryData.session_count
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
                dominant_emotion: profile.profile.dominantEmotions?.[0] || '',
                main_topics: profile.profile.chronicTopics || [],
                emotion_keywords: [], // יצטרך להתמלא מהשיחות
                questions_asked: [], // legacy
                notable_user_responses: [], // legacy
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
