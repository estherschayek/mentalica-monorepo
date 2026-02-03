import fs from 'fs';
import axios from 'axios';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env from CWD and also try monorepo root as a fallback
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootEnvPath = path.resolve(__dirname, '../../../.env');
if (fs.existsSync(rootEnvPath)) {
    dotenv.config({ path: rootEnvPath, override: false });
}

const RAW_WEAVIATE_HOST = process.env.WEAVIATE_HOST || 'http://localhost:8080';
const WEAVIATE_HOST = RAW_WEAVIATE_HOST.startsWith('http') ? RAW_WEAVIATE_HOST : `http://${RAW_WEAVIATE_HOST}`;
const WEAVIATE_API_KEY = process.env.WEAVIATE_API_KEY || process.env.WEAVIATE_AUTH_TOKEN;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const EMBEDDING_MODEL = process.env.OPENAI_EMBED_MODEL || 'text-embedding-3-small';

if (!OPENAI_API_KEY) {
    console.error('❌ Missing OPENAI_API_KEY. Set it in environment or .env');
    process.exit(1);
}

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// Preconfigured axios client for Weaviate
const weaviate = axios.create({
    baseURL: WEAVIATE_HOST,
    headers: {
        ...(WEAVIATE_API_KEY ? { Authorization: `Bearer ${WEAVIATE_API_KEY}` } : {}),
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// קבלת סוג הסוכן כפרמטר מהשורה (listener/investigator/advisor)
const agentType = process.argv[2] || 'listener';
const CLASS_NAME = `KeywordResponse${agentType.charAt(0).toUpperCase() + agentType.slice(1)}`;
// Resolve JSON path relative to this script directory
const JSON_PATH = path.resolve(__dirname, 'data', `keywords-responses.${agentType}.json`);

async function getEmbedding(text) {
    const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: text,
    });
    return response.data[0].embedding;
}

async function ensureClassExists() {
    try {
        await weaviate.get(`/v1/schema/${CLASS_NAME}`);
    } catch (err) {
        if (err.response && err.response.status === 404) {
            const classDef = {
                class: CLASS_NAME,
                vectorizer: 'none',
                properties: [
                    { name: 'keyword', dataType: ['text'] },
                    { name: 'content', dataType: ['text'] },
                ],
            };
            await weaviate.post('/v1/schema', classDef);
            console.log(`ℹ️ נוצרה סכמת מחלקה ${CLASS_NAME} עם vectorizer: none`);
        } else {
            throw err;
        }
    }
}

async function importKeywords() {
    // Ensure class exists (idempotent)
    await ensureClassExists();

    const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
    for (const item of data) {
        try {
            const embedding = await getEmbedding(item.keyword);
            const obj = {
                class: CLASS_NAME,
                properties: {
                    keyword: item.keyword,
                    content: item.content,
                },
                vector: embedding,
            };
            await weaviate.post('/v1/objects', obj);
            console.log(`✔️ הוכנסה מילת מפתח (${agentType}): ${item.keyword}`);
        } catch (e) {
            console.error(`⚠️ שגיאה בהכנסת ${item.keyword}:`, e.response?.data || e.message);
        }
    }
    console.log(`✅ כל מילות המפתח לסוכן ${agentType} נטענו ל-Weaviate (${CLASS_NAME})`);
}

importKeywords().catch((e) => {
    console.error('❌ כשל בתהליך הטעינה:', e.response?.data || e.message);
    process.exit(1);
});
