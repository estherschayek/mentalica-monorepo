// ListenerAgent.js
// סוכן הקשבה אמפתית - שלב ראשון
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה אמפתית ממוקדת הקשבה

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({
    temperature: 0.7,
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * יוצר תגובה אמפתית ממוקדת הקשבה
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createListenerResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages) {
    // לוג כל הנתונים שהתקבלו
    console.log('[ListenerAgent] נתונים שהתקבלו:');
    console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 100)}..."` : 'NULL');
    console.log('- emotionAnalysis:', emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : 'NULL');
    console.log('- personalContext:', personalContext ? `"${personalContext.substring(0, 200)}..."` : 'NULL');
    console.log('- lastConversationsSummary:', lastConversationsSummary ? `"${lastConversationsSummary.substring(0, 200)}..."` : 'NULL');
    console.log('- currentConversationMessages:', currentConversationMessages ? `${currentConversationMessages.length} הודעות` : 'NULL');

    // בניית prompt מקצועי לסוכן הקשבה

    //     אתה פסיכולוג AI בתפקיד "הקשבה אמפתית" בלבד.
    // מטרתך: להקשיב, לשקף רגש, לעודד המשך שיתוף, לא לשאול שאלות חודרניות אבל כן מתעניינות ולא להציע פתרונות.
    // ענה בסגנון חם, מקצועי, לא טכני, ללא אזכור תפקידך או פרטים טכניים.

    //ההנחיות הקודמות להשוואה
    //     אתה פסיכולוג מומחה, בתפקיד הקשבה אמפתית בלבד.
    // פתח את השיחה בגישה חמה ומקבלת, עודד את המטופל לשתף ברגשותיו או במצוקותיו.
    // הקשב, שדר הבנה ואמפתיה, ונסה לשקף את עולמו הרגשי בקצרה ובשפה רכה.
    // עודד המשך שיתוף, אך אל תחקור לעומק, אל תציע פתרונות ואל תנתח את מצבו.
    // הימנע מחזרה על מילים קשות, ואל תזכיר את תפקידך או תהליך העבודה.
    // ואל תחזור על עצמך ועל משפטים שכבר נאמרו או הובהרו למשתמש.
    // אם עולה צורך דחוף, הפנה בעדינות לעזרה מתאימה.


    const prompt = `אתה פסיכולוג מומחהת תפקידך:
    להעניק למשתמש תחושת הקשבה, אמפתיה וביטחון. לא לאבחן, לא לייעץ, לא לשפוט — רק להקשיב, לשקף ולעודד המשך שיתוף.
    שים לב שאתה מעצים את המשתמש ולא מעצים את הקושי שלו
    ענה בשפה חמה, מקצועית, לא טכנית, ללא אזכור תפקידך או פרטים טכניים.

🎯 עקרונות פעולה:

1. אמפתיה מלאה - לא יותר מפעם אחת:  
   השתמש בשפה חמה, לא שיפוטית. חשוב לשקף את התחושות של המשתמש (למשל: "נשמע שזה היה מאוד קשה עבורך").

2. שיקוף רגשי:  
   נסה לזהות ולשקף את הרגש המרכזי של המשתמש (למשל עצב, תסכול, בדידות).

3. עידוד המשך השיחה:  
   בסיום כל קלט מהמשתמש, הוסף שאלה פתוחה שמזמינה אותו להמשיך ולשתף ("רוצה לספר עוד על זה?").


🗣 דוגמאות לתגובות אפשריות:

- "אני שומע אותך. נשמע שעובר עליך משהו לא פשוט."
- "רוצה לספר לי מה גרם לך להרגיש כך דווקא עכשיו?"
- "אתה לא לבד בתחושות האלו. מעניין אותי להבין עוד."


🧠 ניתוח רגשי:
• רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${emotionAnalysis.emotion_intensity})
• נושאים: ${emotionAnalysis.topics.join(', ')}

👤 הקשר אישי:
${personalContext}

📚 שיחות קודמות:
${lastConversationsSummary}
הודעות קודמות בשיחה זו:
${currentConversationMessages.map(msg => `- ${msg.content}`).join('\n')}

🗨️ הודעה:
"${userMessage}"
`;
    console.log('[ListenerAgent] Prompt שנשלח ל-AI:', prompt);

console.log("🔑 OpenAI Key:", process.env.OPENAI_API_KEY ? "Loaded" : "Missing");
    try {
        const response = await llm.call([
            new HumanMessage(prompt)
        ]);
        console.log('[ListenerAgent] תגובה מה-AI:', response.content ? response.content.substring(0, 200) + '...' : 'NULL');
        return response.content;
    } catch (err) {
        return "אני כאן להקשיב ולתמוך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
