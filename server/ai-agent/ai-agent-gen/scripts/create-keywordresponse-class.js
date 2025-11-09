import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const WEAVIATE_HOST = process.env.WEAVIATE_HOST || 'http://localhost:8080';

const classSchema = {
    class: 'KeywordResponse',
    description: 'מיפוי מילות מפתח לתוכן טיפולי',
    properties: [
        {
            name: 'keyword',
            dataType: ['text'],
            description: 'מילות מפתח'
        },
        {
            name: 'content',
            dataType: ['text'],
            description: 'תוכן טיפולי'
        }
    ],
    vectorizer: 'none', // נשתמש ב-embedding חיצוני
    vectorIndexType: 'hnsw',
};

async function createClass() {
    try {
        await axios.post(`${WEAVIATE_HOST}/v1/schema`, classSchema);
        console.log('✅ הקלאס KeywordResponse נוצר בהצלחה ב-Weaviate');
    } catch (err) {
        if (err.response && err.response.status === 422) {
            console.log('ℹ️ הקלאס כבר קיים ב-Weaviate');
        } else {
            console.error('שגיאה ביצירת הקלאס:', err.message);
        }
    }
}

createClass();
