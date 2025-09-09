/**
 * mongooseConnect.js
 * מודול לחיבור mongoose למונגו באותה בסיס נתונים כמו conversationStore
 */

import mongoose from 'mongoose';

let isConnected = false;

export async function ensureMongooseConnection() {
    if (isConnected && mongoose.connection.readyState === 1) {
        return true;
    }

    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mentalica';
        const dbName = process.env.MONGODB_DB || 'mentalica';

        await mongoose.connect(uri, {
            dbName: dbName,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000
        });

        isConnected = true;
        console.log('✅ Mongoose מחובר למונגו');
        return true;

    } catch (error) {
        console.error('❌ שגיאה בחיבור Mongoose למונגו:', error.message);
        isConnected = false;
        return false;
    }
}

export function isMongooseConnected() {
    return isConnected && mongoose.connection.readyState === 1;
}
