#!/usr/bin/env node
/**
 * import-articles-to-weaviate.js
 * כלי להכנסת מאמרים מטבלה ל-Weaviate
 * 
 * שימוש:
 * node scripts/import-articles-to-weaviate.js --file path/to/articles.csv
 * או
 * node scripts/import-articles-to-weaviate.js --json path/to/articles.json
 * או
 * node scripts/import-articles-to-weaviate.js --inline (לטבלה המוגדרת בקוד)
 */

import weaviate from "weaviate-ts-client";
import 'dotenv/config';
import { OpenAIEmbeddings } from "@langchain/openai";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { HtmlToTextTransformer } from "@langchain/community/document_transformers/html_to_text";
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse as parseCSV } from 'csv-parse/sync';

// נתיב הקובץ הנוכחי
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// טבלת המאמרים המוגדרת בקוד (גיבוי אם אין קובץ חיצוני)
const ARTICLES_TABLE = [
    {
        topic: "כעס",
        articles: [
            {
                title: "ניהול כעסים – איך להתמודד עם כעס",
                url: "https://www.betipulnet.co.il/page/anger_management/",
                source: "בטיפולנט"
            },
            {
                title: "כעס: למה הוא מתפרץ ואיך לנהל אותו?",
                url: "https://www.drtal.co.il/%D7%9B%D7%A2%D7%A1",
                source: "ד\"ר טל"
            }
        ]
    },
    {
        topic: "חרדה",
        articles: [
            {
                title: "חרדה – מה זה ואיך מתמודדים",
                url: "https://www.betipulnet.co.il/articles/%D7%97%D7%A8%D7%93%D7%94/",
                source: "בטיפולנט"
            },
            {
                title: "מה עושים כשחרדה מציפה אותנו?",
                url: "https://www.drtal.co.il/%D7%97%D7%A8%D7%93%D7%94",
                source: "ד\"ר טל"
            }
        ]
    },
    {
        topic: "התמודדות חברתית / חרדה חברתית",
        articles: [
            {
                title: "חרדה חברתית – סימפטומים ודרכי טיפול",
                url: "https://www.betipulnet.co.il/articles/%D7%97%D7%A8%D7%93%D7%94_%D7%97%D7%91%D7%A8%D7%AA%D7%99%D7%AA/",
                source: "בטיפולנט"
            },
            {
                title: "איך להתמודד עם דחייה חברתית",
                url: "https://www.tipulpsychology.co.il/%D7%9E%D7%90%D7%9E%D7%A8%D7%99%D7%9D/%D7%93%D7%97%D7%99%D7%99%D7%94-%D7%97%D7%91%D7%A8%D7%AA%D7%99%D7%AA.html",
                source: "מרכז קוגניטיבי-התנהגותי"
            }
        ]
    },
    {
        topic: "דימוי עצמי נמוך",
        articles: [
            {
                title: "דימוי עצמי נמוך – איך זה נראה ואיך לטפל",
                url: "https://www.betipulnet.co.il/articles/%D7%93%D7%99%D7%9E%D7%95%D7%99_%D7%A2%D7%A6%D7%9E%D7%99_%D7%A0%D7%9E%D7%95%D7%9A/",
                source: "בטיפולנט"
            },
            {
                title: "ביטחון עצמי – איך לחזק אותו",
                url: "https://www.drtal.co.il/%D7%91%D7%99%D7%98%D7%97%D7%95%D7%9F-%D7%A2%D7%A6%D7%9E%D7%99",
                source: "ד\"ר טל"
            }
        ]
    },
    {
        topic: "פרפקציוניזם",
        articles: [
            {
                title: "פרפקציוניזם – בין מצוינות לשיתוק",
                url: "https://www.betipulnet.co.il/articles/%D7%A4%D7%A8%D7%A4%D7%A7%D7%A6%D7%99%D7%95%D7%A0%D7%99%D7%96%D7%9D/",
                source: "בטיפולנט"
            }
        ]
    },
    {
        topic: "בושה ואשמה",
        articles: [
            {
                title: "בושה – למה היא מופיעה ואיך להתמודד",
                url: "https://www.betipulnet.co.il/articles/%D7%91%D7%95%D7%A9%D7%94/",
                source: "בטיפולנט"
            },
            {
                title: "אשמה – מתי היא מועילה ומתי פוגעת",
                url: "https://www.drtal.co.il/%D7%90%D7%A9%D7%9E%D7%94",
                source: "ד\"ר טל"
            }
        ]
    },
    {
        topic: "עצב / דיכאון קל",
        articles: [
            {
                title: "עצב ודיכאון – מה ההבדל?",
                url: "https://www.betipulnet.co.il/articles/%D7%A2%D7%A6%D7%91_%D7%95%D7%93%D7%99%D7%9B%D7%90%D7%95%D7%9F/",
                source: "בטיפולנט"
            }
        ]
    },
    {
        topic: "לחץ / סטרס",
        articles: [
            {
                title: "לחץ – מה הוא עושה לגוף ולנפש",
                url: "https://www.betipulnet.co.il/articles/%D7%9C%D7%97%D7%A5/",
                source: "בטיפולנט"
            },
            {
                title: "איך להירגע בלחץ יומיומי",
                url: "https://www.drtal.co.il/%D7%9C%D7%97%D7%A5",
                source: "ד\"ר טל"
            }
        ]
    },
    {
        topic: "קושי בוויסות רגשי",
        articles: [
            {
                title: "ויסות רגשי – מה זה ולמה זה קשה לנו",
                url: "https://www.betipulnet.co.il/page/Emotional_regulation_and_anger_management_magazine/",
                source: "בטיפולנט"
            }
        ]
    },
    {
        topic: "קנאה והשוואה",
        articles: [
            {
                title: "קנאה – איך להתמודד איתה",
                url: "https://www.drtal.co.il/%D7%A7%D7%A0%D7%90%D7%94",
                source: "ד\"ר טל"
            }
        ]
    }
];

// הגדרות סביבה
const WEAVIATE_SCHEME = process.env.WEAVIATE_SCHEME || "http";
const WEAVIATE_HOST = process.env.WEAVIATE_HOST || "localhost:8080";
const WEAVIATE_API_KEY = process.env.WEAVIATE_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

console.log("סקריפט התחיל!");
// בדיקת הגדרות
if (!OPENAI_API_KEY) {
    console.error("❌ שגיאה: OPENAI_API_KEY לא הוגדר");
    process.exit(1);
}

// יצירת לקוח Weaviate
const client = weaviate.client({
    scheme: WEAVIATE_SCHEME,
    host: WEAVIATE_HOST,
    apiKey: WEAVIATE_API_KEY ? new weaviate.ApiKey(WEAVIATE_API_KEY) : undefined,
});

// הגדרת embeddings
const embeddings = new OpenAIEmbeddings({
    apiKey: OPENAI_API_KEY,
    modelName: "text-embedding-ada-002"
});

// מחלק טקסט
const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1500,
    chunkOverlap: 200,
});

// המרת HTML לטקסט
const htmlTransformer = new HtmlToTextTransformer();

/**
 * יוצר או מוודא שקיימת הסכימה ב-Weaviate
 */
async function ensureWeaviateSchema() {
    console.log("🔧 בודק וליצור schema ב-Weaviate...");

    try {
        // בדיקה אם ה-class כבר קיים
        const existingClasses = await client.schema.getter().do();
        const hasTherapyKnowledge = existingClasses.classes?.some(
            cls => cls.class === "TherapyKnowledge"
        );

        if (!hasTherapyKnowledge) {
            console.log("📋 יוצר class חדש: TherapyKnowledge");

            const schema = {
                class: "TherapyKnowledge",
                description: "Knowledge base for therapy-related articles and content",
                vectorizer: "text2vec-openai",
                moduleConfig: {
                    "text2vec-openai": {
                        model: "ada",
                        modelVersion: "002",
                        type: "text"
                    }
                },
                properties: [
                    {
                        name: "title",
                        dataType: ["text"],
                        description: "Title of the article"
                    },
                    {
                        name: "content",
                        dataType: ["text"],
                        description: "Main content of the article"
                    },
                    {
                        name: "topic",
                        dataType: ["text"],
                        description: "Main emotional/therapeutic topic"
                    },
                    {
                        name: "source",
                        dataType: ["text"],
                        description: "Source website or publication"
                    },
                    {
                        name: "url",
                        dataType: ["text"],
                        description: "Original URL of the article"
                    },
                    {
                        name: "chunk_index",
                        dataType: ["int"],
                        description: "Index of text chunk from original article"
                    },
                    {
                        name: "total_chunks",
                        dataType: ["int"],
                        description: "Total number of chunks from original article"
                    },
                    {
                        name: "import_date",
                        dataType: ["date"],
                        description: "Date when the article was imported"
                    }
                ]
            };

            await client.schema.classCreator().withClass(schema).do();
            console.log("✅ Schema נוצרה בהצלחה");
        } else {
            console.log("✅ Schema כבר קיימת");
        }
    } catch (error) {
        console.error("❌ שגיאה ביצירת schema:", error);
        throw error;
    }
}

/**
 * שולף תוכן מכתובת URL
 */
async function fetchArticleContent(url, title) {
    console.log(`  📥 שולף תוכן מ: ${url}`);

    try {
        const loader = new CheerioWebBaseLoader(url);
        const docs = await loader.load();

        if (!docs || docs.length === 0) {
            throw new Error("לא נמצא תוכן באתר");
        }

        // המרת HTML לטקסט נקי
        const transformedDocs = await htmlTransformer.transformDocuments(docs);
        let content = transformedDocs[0]?.pageContent || docs[0]?.pageContent || "";

        // ניקוי טקסט בסיסי
        content = content
            .replace(/\n\s*\n\s*\n/g, '\n\n') // הסרת שורות ריקות מיותרות
            .replace(/\t+/g, ' ') // החלפת טאבים ברווחים
            .trim();

        if (!content || content.length < 100) {
            throw new Error("תוכן קצר מדי או ריק");
        }

        console.log(`  ✅ נשלף תוכן (${content.length} תווים)`);
        return content;

    } catch (error) {
        console.error(`  ❌ שגיאה בשליפת תוכן מ ${url}:`, error.message);
        return null;
    }
}

/**
 * מחלק טקסט לחלקים קטנים וממירם לווקטורים
 */
async function processAndStoreArticle(article, topic) {
    const { title, url, source } = article;

    console.log(`📄 מעבד מאמר: "${title}"`);

    // שליפת תוכן
    const content = await fetchArticleContent(url, title);
    if (!content) {
        console.log(`  ⏭️ מדלג על מאמר בגלל כשל בשליפה`);
        return { success: false, error: "כשל בשליפת תוכן" };
    }

    try {
        // חלוקת הטקסט לחלקים
        const chunks = await textSplitter.splitText(content);
        console.log(`  📑 חולק ל-${chunks.length} חלקים`);

        // הכנסת כל חלק ל-Weaviate
        let successCount = 0;
        const currentDate = new Date().toISOString();

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];

            if (chunk.trim().length < 50) {
                console.log(`  ⏭️ מדלג על חלק ${i + 1} (קצר מדי)`);
                continue;
            }

            try {
                // יצירת embedding
                const embedding = await embeddings.embedQuery(chunk);

                // הכנסה ל-Weaviate
                await client.data
                    .creator()
                    .withClassName("TherapyKnowledge")
                    .withProperties({
                        title,
                        content: chunk,
                        topic,
                        source,
                        url,
                        chunk_index: i + 1,
                        total_chunks: chunks.length,
                        import_date: currentDate
                    })
                    .withVector(embedding)
                    .do();

                successCount++;
                console.log(`  ✅ חלק ${i + 1}/${chunks.length} נשמר`);

                // השהייה קצרה למניעת rate limiting
                await new Promise(resolve => setTimeout(resolve, 100));

            } catch (error) {
                console.error(`  ❌ שגיאה בשמירת חלק ${i + 1}:`, error.message);
            }
        }

        console.log(`  🎉 הושלם! ${successCount}/${chunks.length} חלקים נשמרו`);
        return {
            success: true,
            chunksProcessed: chunks.length,
            chunksStored: successCount
        };

    } catch (error) {
        console.error(`  ❌ שגיאה בעיבוד מאמר "${title}":`, error.message);
        return { success: false, error: error.message };
    }
}

/**
 * קריאת קובץ CSV
 */
async function readCSVFile(filePath) {
    console.log(`📖 קורא קובץ CSV: ${filePath}`);

    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const records = parseCSV(fileContent, {
            columns: true,
            skip_empty_lines: true,
            delimiter: ',',
            quote: '"'
        });

        // המרת CSV לפורמט הפנימי
        const articlesData = convertCSVToArticlesFormat(records);

        console.log(`✅ נקראו ${records.length} רשומות מהקובץ`);
        return articlesData;

    } catch (error) {
        console.error(`❌ שגיאה בקריאת קובץ CSV:`, error.message);
        throw error;
    }
}

/**
 * ממיר CSV לפורמט הפנימי של מאמרים
 */
function convertCSVToArticlesFormat(csvRecords) {
    const topicsMap = new Map();

    for (const record of csvRecords) {
        const { topic, title, url, source } = record;

        if (!topicsMap.has(topic)) {
            topicsMap.set(topic, {
                topic,
                articles: []
            });
        }

        topicsMap.get(topic).articles.push({
            title: title.trim(),
            url: url.trim(),
            source: source.trim()
        });
    }

    return Array.from(topicsMap.values());
}

/**
 * קריאת קובץ JSON
 */
async function readJSONFile(filePath) {
    console.log(`📖 קורא קובץ JSON: ${filePath}`);

    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const data = JSON.parse(fileContent);

        console.log(`✅ נקרא קובץ JSON בהצלחה`);
        return data;

    } catch (error) {
        console.error(`❌ שגיאה בקריאת קובץ JSON:`, error.message);
        throw error;
    }
}

/**
 * פונקציה ראשית
 */
async function main() {
    console.log("🚀 מתחיל תהליך יבוא מאמרים ל-Weaviate");
    console.log("=====================================");

    const args = process.argv.slice(2);
    let articlesData = ARTICLES_TABLE;

    // ניתוח פרמטרים
    if (args.includes('--file')) {
        const fileIndex = args.indexOf('--file') + 1;
        const filePath = args[fileIndex];

        if (!filePath) {
            console.error("❌ שגיאה: נדרש לציין נתיב לקובץ אחרי --file");
            process.exit(1);
        }

        if (filePath.endsWith('.csv')) {
            articlesData = await readCSVFile(filePath);
        } else {
            console.error("❌ שגיאה: קובץ חייב להיות בפורמט CSV (.csv)");
            process.exit(1);
        }
    } else if (args.includes('--json')) {
        const fileIndex = args.indexOf('--json') + 1;
        const filePath = args[fileIndex];

        if (!filePath) {
            console.error("❌ שגיאה: נדרש לציין נתיב לקובץ אחרי --json");
            process.exit(1);
        }

        articlesData = await readJSONFile(filePath);
    } else if (args.includes('--inline')) {
        console.log("📋 משתמש בטבלה המוגדרת בקוד");
    } else {
        console.log("📋 לא צוין פרמטר קלט, משתמש בטבלה המוגדרת בקוד");
        console.log("💡 עצה: השתמש ב--file, --json או --inline");
    }

    try {
        // וידוא schema
        await ensureWeaviateSchema();

        // עיבוד כל הנושאים והמאמרים
        let totalArticles = 0;
        let totalSuccess = 0;
        let totalChunks = 0;

        for (const topicData of articlesData) {
            const { topic, articles } = topicData;

            console.log(`\n🎯 מעבד נושא: "${topic}"`);
            console.log("=" + "=".repeat(topic.length + 13));

            for (const article of articles) {
                totalArticles++;

                const result = await processAndStoreArticle(article, topic);

                if (result.success) {
                    totalSuccess++;
                    totalChunks += result.chunksStored || 0;
                }

                // השהייה בין מאמרים
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        console.log("\n🎉 תהליך היבוא הושלם!");
        console.log("========================");
        console.log(`📊 סטטיסטיקות:`);
        console.log(`   • סה\"כ מאמרים: ${totalArticles}`);
        console.log(`   • מאמרים שנשמרו בהצלחה: ${totalSuccess}`);
        console.log(`   • סה\"כ חלקי טקסט שנשמרו: ${totalChunks}`);
        console.log(`   • אחוז הצלחה: ${totalArticles > 0 ? Math.round((totalSuccess / totalArticles) * 100) : 0}%`);

        if (totalSuccess < totalArticles) {
            console.log("\n⚠️  חלק מהמאמרים לא נשמרו - בדוק את השגיאות למעלה");
        }

    } catch (error) {
        console.error("❌ שגיאה כללית:", error.message);
        process.exit(1);
    }
}

main()
    .then(() => {
        console.log("\n✅ הסקריפט הושלם בהצלחה");
        process.exit(0);
    })
    .catch((error) => {
        console.error("\n❌ הסקריפט נכשל:", error);
        process.exit(1);
    });
