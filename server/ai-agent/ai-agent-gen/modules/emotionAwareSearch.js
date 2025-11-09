// backend/modules/emotionAwareSearch.js
import { WeaviateStore } from "@langchain/weaviate";
import { OpenAIEmbeddings } from "@langchain/openai";
import weaviate from "weaviate-ts-client";
import dotenv from 'dotenv';
import OpenAI from 'openai';
dotenv.config();

// משתני הסביבה נטענים כבר ב-index.js

const vectorClient = weaviate.client({
    scheme: process.env.WEAVIATE_SCHEME || "http",
    host: process.env.WEAVIATE_HOST || "localhost:8080",
    apiKey: process.env.WEAVIATE_API_KEY ? new weaviate.ApiKey(process.env.WEAVIATE_API_KEY) : undefined,
});

const vectorStore = new WeaviateStore(new OpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY
}), {
    client: vectorClient,
    indexName: "TherapyKnowledge",
});

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// מיפוי רגשות לקטגוריות חיפוש
const EMOTION_SEARCH_MAPPING = {
    'חרד': ['anxiety', 'stress', 'panic', 'worry'],
    'anxious': ['anxiety', 'stress', 'panic', 'worry'],
    'עצוב': ['depression', 'sadness', 'grief', 'loss'],
    'sad': ['depression', 'sadness', 'grief', 'loss'],
    'כועס': ['anger', 'frustration', 'rage', 'irritation'],
    'angry': ['anger', 'frustration', 'rage', 'irritation'],
    'מתוסכל': ['frustration', 'anger', 'disappointment'],
    'frustrated': ['frustration', 'anger', 'disappointment'],
    'בודד': ['loneliness', 'isolation', 'relationships'],
    'lonely': ['loneliness', 'isolation', 'relationships'],
    'מפחד': ['fear', 'phobia', 'anxiety', 'panic'],
    'afraid': ['fear', 'phobia', 'anxiety', 'panic'],
    'עייף': ['fatigue', 'burnout', 'sleep', 'exhaustion'],
    'tired': ['fatigue', 'burnout', 'sleep', 'exhaustion'],
    'מבולבל': ['confusion', 'uncertainty', 'decision_making'],
    'confused': ['confusion', 'uncertainty', 'decision_making']
};

// מיפוי נושאים לקטגוריות חיפוש
const TOPIC_SEARCH_MAPPING = {
    'עבודה': ['work', 'career', 'burnout', 'workplace_stress'],
    'work': ['work', 'career', 'burnout', 'workplace_stress'],
    'מערכות יחסים': ['relationships', 'communication', 'conflict'],
    'relationships': ['relationships', 'communication', 'conflict'],
    'משפחה': ['family', 'relationships', 'communication'],
    'family': ['family', 'relationships', 'communication'],
    'זוגיות': ['relationships', 'intimacy', 'communication'],
    'romance': ['relationships', 'intimacy', 'communication'],
    'חברים': ['friendship', 'social', 'relationships'],
    'friends': ['friendship', 'social', 'relationships'],
    'כסף': ['financial_stress', 'anxiety', 'worry'],
    'money': ['financial_stress', 'anxiety', 'worry'],
    'בריאות': ['health_anxiety', 'medical', 'worry'],
    'health': ['health_anxiety', 'medical', 'worry'],
    'לימודים': ['academic_stress', 'performance_anxiety'],
    'studies': ['academic_stress', 'performance_anxiety'],
    'שינה': ['sleep', 'insomnia', 'fatigue'],
    'sleep': ['sleep', 'insomnia', 'fatigue']
};

/**
 * חיפוש מתקדם לפי רגש ונושאים
 */
export async function emotionAwareSearch(userMessage, detectedEmotion, detectedTopics, limit = 5) {
    try {
        console.log(`🎯 מבצע חיפוש מותאם לרגש: ${detectedEmotion}, נושאים: ${detectedTopics.join(', ')}`);

        const searchResults = [];

        // שלב 1: חיפוש ישיר על ההודעה
        try {
            const directResults = await vectorStore.similaritySearch(userMessage, Math.ceil(limit / 2));
            searchResults.push(...directResults.map(doc => ({
                ...doc,
                searchType: 'direct',
                relevanceScore: 1.0
            })));
        } catch (error) {
            console.warn('שגיאה בחיפוש ישיר:', error.message);
        }

        // שלב 2: חיפוש לפי רגש
        if (detectedEmotion && EMOTION_SEARCH_MAPPING[detectedEmotion]) {
            for (const emotionCategory of EMOTION_SEARCH_MAPPING[detectedEmotion]) {
                try {
                    const emotionResults = await searchByCategory(emotionCategory, 'emotion_type', 2);
                    searchResults.push(...emotionResults.map(doc => ({
                        ...doc,
                        searchType: 'emotion',
                        relevanceScore: 0.8,
                        matchedCategory: emotionCategory
                    })));
                } catch (error) {
                    console.warn(`שגיאה בחיפוש רגש ${emotionCategory}:`, error.message);
                }
            }
        }

        // שלב 3: חיפוש לפי נושאים
        for (const topic of detectedTopics) {
            if (TOPIC_SEARCH_MAPPING[topic]) {
                for (const topicCategory of TOPIC_SEARCH_MAPPING[topic]) {
                    try {
                        const topicResults = await searchByCategory(topicCategory, 'category', 2);
                        searchResults.push(...topicResults.map(doc => ({
                            ...doc,
                            searchType: 'topic',
                            relevanceScore: 0.7,
                            matchedCategory: topicCategory
                        })));
                    } catch (error) {
                        console.warn(`שגיאה בחיפוש נושא ${topicCategory}:`, error.message);
                    }
                }
            }
        }

        // שלב 4: מיון ודה-דופליקציה
        const uniqueResults = deduplicateResults(searchResults);
        const sortedResults = uniqueResults
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, limit);

        console.log(`📚 נמצאו ${sortedResults.length} תוצאות רלוונטיות`);

        return {
            results: sortedResults,
            searchSummary: {
                totalFound: sortedResults.length,
                searchTypes: [...new Set(sortedResults.map(r => r.searchType))],
                emotionMatches: sortedResults.filter(r => r.searchType === 'emotion').length,
                topicMatches: sortedResults.filter(r => r.searchType === 'topic').length,
                directMatches: sortedResults.filter(r => r.searchType === 'direct').length
            }
        };

    } catch (error) {
        console.error('שגיאה בחיפוש מותאם רגש:', error);
        // fallback לחיפוש רגיל
        try {
            const fallbackResults = await vectorStore.similaritySearch(userMessage, limit);
            return {
                results: fallbackResults.map(doc => ({
                    ...doc,
                    searchType: 'fallback',
                    relevanceScore: 0.5
                })),
                searchSummary: {
                    totalFound: fallbackResults.length,
                    searchTypes: ['fallback'],
                    emotionMatches: 0,
                    topicMatches: 0,
                    directMatches: fallbackResults.length
                }
            };
        } catch (fallbackError) {
            console.error('גם החיפוש הרגיל נכשל:', fallbackError);
            return {
                results: [],
                searchSummary: {
                    totalFound: 0,
                    searchTypes: [],
                    emotionMatches: 0,
                    topicMatches: 0,
                    directMatches: 0
                }
            };
        }
    }
}

/**
 * חיפוש לפי קטגוריה ספציפית
 */
async function searchByCategory(categoryValue, categoryField, limit = 3) {
    try {
        const result = await vectorClient.graphql.get()
            .withClassName("TherapyKnowledge")
            .withFields("content category emotion_type")
            .withWhere({
                path: [categoryField],
                operator: "Equal",
                valueString: categoryValue
            })
            .withLimit(limit)
            .do();

        const documents = result.data.Get.TherapyKnowledge || [];
        return documents.map(doc => ({
            pageContent: doc.content,
            metadata: {
                category: doc.category,
                emotion_type: doc.emotion_type
            }
        }));
    } catch (error) {
        console.warn(`שגיאה בחיפוש קטגוריה ${categoryValue}:`, error.message);
        return [];
    }
}

/**
 * הסרת כפילויות מתוצאות החיפוש
 */
function deduplicateResults(results) {
    const seen = new Set();
    return results.filter(result => {
        const content = result.pageContent.substring(0, 100); // השוואה על 100 תווים ראשונים
        if (seen.has(content)) {
            return false;
        }
        seen.add(content);
        return true;
    });
}

/**
 * יצירת סיכום של המידע הנמצא
 */
export function generateKnowledgeSummary(searchResults) {
    if (!searchResults.results || searchResults.results.length === 0) {
        return "לא נמצא מידע מקצועי רלוונטי במאגר הידע.";
    }

    const { results, searchSummary } = searchResults;

    let summary = `נמצאו ${searchSummary.totalFound} מקורות מקצועיים רלוונטיים:\n\n`;

    // קיבוץ לפי סוג חיפוש
    const byType = {
        direct: results.filter(r => r.searchType === 'direct'),
        emotion: results.filter(r => r.searchType === 'emotion'),
        topic: results.filter(r => r.searchType === 'topic'),
        fallback: results.filter(r => r.searchType === 'fallback')
    };

    // תוכן מקצועי עיקרי
    summary += "📚 מידע מקצועי רלוונטי:\n";
    summary += results.slice(0, 3).map(result => result.pageContent).join("\n\n");

    // פירוט מקורות אם רלוונטי
    if (searchSummary.emotionMatches > 0 || searchSummary.topicMatches > 0) {
        summary += "\n\n🎯 מידע זה נבחר בהתבסס על:";
        if (searchSummary.emotionMatches > 0) {
            summary += `\n• ${searchSummary.emotionMatches} מקורות לפי הרגש שזוהה`;
        }
        if (searchSummary.topicMatches > 0) {
            summary += `\n• ${searchSummary.topicMatches} מקורות לפי הנושאים שזוהו`;
        }
        if (searchSummary.directMatches > 0) {
            summary += `\n• ${searchSummary.directMatches} מקורות ישירים`;
        }
    }

    return summary;
}

/**
 * הוספת תוכן חדש למאגר הידע עם תיוג אוטומטי
 */
export async function addContentWithAutoTagging(content, manualCategory = null, manualEmotion = null) {
    try {
        // ניסיון לזהות קטגוריה ורגש אוטומטית אם לא סופקו
        let category = manualCategory;
        let emotion_type = manualEmotion;

        if (!category || !emotion_type) {
            const autoTags = await autoTagContent(content);
            category = category || autoTags.category;
            emotion_type = emotion_type || autoTags.emotion_type;
        }

        const objectToAdd = {
            class: "TherapyKnowledge",
            properties: {
                content: content,
                category: category || "general",
                emotion_type: emotion_type || "neutral"
            }
        };

        await vectorClient.data.creator()
            .withClassName("TherapyKnowledge")
            .withProperties(objectToAdd.properties)
            .do();

        console.log(`✅ נוסף תוכן חדש: קטגוריה=${category}, רגש=${emotion_type}`);
        return true;
    } catch (error) {
        console.error('שגיאה בהוספת תוכן חדש:', error);
        return false;
    }
}

/**
 * תיוג אוטומטי של תוכן (פשוט)
 */
async function autoTagContent(content) {
    const lowerContent = content.toLowerCase();

    // זיהוי קטגוריה
    let category = "general";
    if (lowerContent.includes('חרדה') || lowerContent.includes('anxiety')) category = "anxiety";
    else if (lowerContent.includes('דיכאון') || lowerContent.includes('depression')) category = "depression";
    else if (lowerContent.includes('יחסים') || lowerContent.includes('relationship')) category = "relationships";
    else if (lowerContent.includes('שינה') || lowerContent.includes('sleep')) category = "sleep";
    else if (lowerContent.includes('כעס') || lowerContent.includes('anger')) category = "anger";

    // זיהוי רגש
    let emotion_type = "neutral";
    if (lowerContent.includes('חרד') || lowerContent.includes('anxious')) emotion_type = "anxious";
    else if (lowerContent.includes('עצוב') || lowerContent.includes('sad')) emotion_type = "sad";
    else if (lowerContent.includes('כועס') || lowerContent.includes('angry')) emotion_type = "angry";
    else if (lowerContent.includes('מתוסכל') || lowerContent.includes('frustrated')) emotion_type = "frustrated";
    else if (lowerContent.includes('חיובי') || lowerContent.includes('positive')) emotion_type = "positive";

    return { category, emotion_type };
}

/**
 * קבלת סטטיסטיקות מאגר הידע
 */
export async function getKnowledgeBaseStats() {
    try {
        const result = await vectorClient.graphql.aggregate()
            .withClassName("TherapyKnowledge")
            .withFields("meta { count }")
            .do();

        const totalCount = result.data.Aggregate.TherapyKnowledge[0].meta.count;

        // קבלת פילוח לפי קטגוריות
        const categoryResult = await vectorClient.graphql.aggregate()
            .withClassName("TherapyKnowledge")
            .withFields("groupedBy { path value } meta { count }")
            .withGroupBy(["category"])
            .do();

        const categoriesData = categoryResult.data.Aggregate.TherapyKnowledge || [];

        return {
            totalDocuments: totalCount,
            categories: categoriesData.map(item => ({
                category: item.groupedBy.value,
                count: item.meta.count
            })),
            lastUpdated: new Date().toISOString()
        };
    } catch (error) {
        console.error('שגיאה בקבלת סטטיסטיקות מאגר הידע:', error);
        return {
            totalDocuments: 0,
            categories: [],
            lastUpdated: new Date().toISOString(),
            error: error.message
        };
    }
}

// === חיפוש וקטורי על מילות מפתח מקצועיות (KeywordResponse) ===
const keywordVectorStore = new WeaviateStore(new OpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY
}), {
    client: vectorClient,
    indexName: "KeywordResponse",
});

/**
 * חיפוש מקצועי על מילות מפתח (vector search על KeywordResponse)
 * @param {string} userMessage
 * @param {number} limit
 * @param {string} agentType - listener/investigator/advisor
 * @returns {Promise<Array<{keyword: string, content: string, score: number}>>}
 */
export async function keywordProfessionalSearch(userMessage, limit = 3, agentType = 'listener') {
    const classMap = {
        listener: 'KeywordResponseListener',
        investigator: 'KeywordResponseInvestigator',
        advisor: 'KeywordResponseAdvisor'
    };
    const className = classMap[agentType] || classMap.listener;

    try {
        // יצירת embedding תואם לדגם בו השתמשתם בייבוא (text-embedding-ada-002)
        const embeddings = new OpenAIEmbeddings({ apiKey: process.env.OPENAI_API_KEY, model: 'text-embedding-ada-002' });
        const vector = await embeddings.embedQuery(userMessage);

        const result = await vectorClient.graphql.get()
            .withClassName(className)
            .withFields("keyword content _additional { id certainty distance }")
            .withNearVector({ vector })
            .withLimit(limit)
            .do();

        const rows = (result?.data?.Get?.[className]) || [];

        // הכנה לשער לקסיקלי עדין: פירוק לטוקנים והשוואת חפיפה
        const norm = (s) => (s || '').toString().toLowerCase().normalize('NFKC');
        const toTokens = (s) => norm(s)
            .replace(/[.,!?;:"'()\[\]{}\\/\-]/g, ' ')
            .split(/\s+/)
            .filter(Boolean);
        const userTokensSet = new Set(toTokens(userMessage));

        const mapped = rows.map(r => {
            const certainty = r?._additional?.certainty;
            const distance = r?._additional?.distance;
            // ציון בסיס מהווקטורים
            let baseScore = typeof certainty === 'number' ? certainty : (typeof distance === 'number' ? Math.max(0, Math.min(1, 1 - distance)) : 0);

            // שער לקסיקלי: חפיפה מילולית בין טקסט המשתמש ל-keyword
            const kw = r?.keyword || '';
            const kwTokens = new Set(toTokens(kw));
            let overlap = 0;
            for (const t of kwTokens) {
                if (userTokensSet.has(t)) overlap++;
            }
            const hasOverlap = overlap > 0;

            // התאמת ציון: בוסט קל אם יש חפיפה, קנס קל אם אין
            let score = baseScore;
            score = hasOverlap ? Math.min(1, score + 0.08) : Math.max(0, score - 0.1);

            return { keyword: kw, content: r?.content || '', score };
        })
            // העלאת הסף כדי לצמצם שכנים רחוקים
            .filter(d => d.score >= 0.85)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);

        return mapped;
    } catch (error) {
        console.warn('שגיאה בחיפוש מילות מפתח מקצועיות (nearVector):', error?.message || error);
        return [];
    }
}

/**
 * פיצול טקסט למשפטים/משמעויות עיקריות באמצעות OpenAI
 * @param {string} text
 * @returns {Promise<string[]>}
 */
export async function splitTextToSentencesAI(text) {
    const prompt = `פצל את הטקסט הבא למשפטים או חלקים משמעותיים, כל משפט בשורה נפרדת:\n\n${text}`;
    const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0,
        max_tokens: 256
    });
    return response.choices[0].message.content.split('\n').map(s => s.trim()).filter(Boolean);
}

/**
 * חיפוש מקצועי על כל משפט בנפרד ואיחוד תוצאות (ללא כפילויות)
 * @param {string} userMessage
 * @param {number} limit
 * @param {string} agentType
 * @returns {Promise<Array<{keyword: string, content: string, score: number}>>}
 */
export async function keywordProfessionalSearchMulti(userMessage, limit = 3, agentType = 'listener') {
    const sentences = await splitTextToSentencesAI(userMessage);
    const allResults = [];
    for (const sentence of sentences) {
        const results = await keywordProfessionalSearch(sentence, limit, agentType);
        allResults.push(...results);
    }
    // איחוד תוצאות לפי content
    const seen = new Set();
    const unique = [];
    for (const r of allResults) {
        const key = r.content.slice(0, 100);
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(r);
        }
    }
    return unique;
}
