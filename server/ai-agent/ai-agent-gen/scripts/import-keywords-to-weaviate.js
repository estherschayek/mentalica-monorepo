import fs from 'fs';
import axios from 'axios';
import dotenv from 'dotenv';
import OpenAI from 'openai';
dotenv.config();

const WEAVIATE_HOST = process.env.WEAVIATE_HOST || 'http://localhost:8080';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// קבלת סוג הסוכן כפרמטר מהשורה (listener/investigator/advisor)
const agentType = process.argv[2] || 'listener';
const CLASS_NAME = `KeywordResponse${agentType.charAt(0).toUpperCase() + agentType.slice(1)}`;
const JSON_PATH = `scripts/data/keywords-responses.${agentType}.json`;

async function getEmbedding(text) {
    const response = await openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text,
    });
    return response.data[0].embedding;
}

async function importKeywords() {
    const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
    for (const item of data) {
        const embedding = await getEmbedding(item.keyword);
        const obj = {
            class: CLASS_NAME,
            properties: {
                keyword: item.keyword,
                content: item.content,
            },
            vector: embedding,
        };
        await axios.post(`${WEAVIATE_HOST}/v1/objects`, obj);
        console.log(`✔️ הוכנסה מילת מפתח (${agentType}): ${item.keyword}`);
    }
    console.log(`✅ כל מילות המפתח לסוכן ${agentType} נטענו ל-Weaviate (${CLASS_NAME})`);
}

importKeywords().catch(console.error);
