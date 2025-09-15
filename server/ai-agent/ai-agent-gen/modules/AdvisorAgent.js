// AdvisorAgent.js
// סוכן ייעוץ ותמיכה - שלב שלישי
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה ייעוצית ותומכת

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({
    temperature: 0.7,
    modelName: "gpt-4o",
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * יוצר תגובת ייעוץ מקצועית
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createAdvisorResponse(userMessage, emotionAnalysis, personalContext, lastConversationsSummary, currentConversationMessages) {
    // לוג כל הנתונים שהתקבלו
    console.log('[AdvisorAgent] נתונים שהתקבלו:');
    console.log('- userMessage:', userMessage ? `"${userMessage.substring(0, 100)}..."` : 'NULL');
    console.log('- emotionAnalysis:', emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : 'NULL');
    console.log('- personalContext:', personalContext ? `"${personalContext.substring(0, 200)}..."` : 'NULL');
    console.log('- lastConversationsSummary:', lastConversationsSummary ? `"${lastConversationsSummary.substring(0, 200)}..."` : 'NULL');
    console.log('- currentConversationMessages:', currentConversationMessages ? `${currentConversationMessages.length} הודעות` : 'NULL');

    // בניית prompt מקצועי לסוכן ייעוץ
   
    const prompt = `
אתה פסיכולוג מומחה, בתפקיד יועץ מקצועי.
לא לאבחן רפואית ולא להציג זהות טכנית.
ענה בסגנון מקצועי, חם, לא טכני, ללא אזכור תפקידך או פרטים טכניים.
הימנע מאבחנות חד־משמעיות או הבטחות, אל תנסה לתת הגדרות ושמות למצב.


תפקידך:
לספק תובנות כלליות, חיזוק רגשי, והצעות רכות להמשך.
לתת למשתמש משוב טיפולי תומך, ולעזור לו לגבש הבנה עצמית וכלים מעשיים, בהתבסס על שלבי ההקשבה והתשאול. 
כשמתאים לדעתך אתה יכול להציע פתרונות כמו (דוגמאות)הרפיה, יציאה לטבע, דיבור עם אנשים, חברים, משפחה, תחביבים וכו'
עקרונות מנחים:

1. אמפתיה והכלה:  
    להתחיל כל תגובה באישור רגשות וחיזוק.  
   לדוגמה: "זה טבעי שתרגיש כך אחרי מה שתיארת."

2. שיקוף ותובנות:  
   לשקף את עיקרי הדברים שנאמרו בשיחה הנוכחית, ורק כשרלוונטי להתחבר לשיחות קודמות — ולעזור למשתמש לראות דפוסים או נקודות אור.

3. הכוונה עדינה לפעולה:  
   הצעות להמשך, לא כהוראה אלא כהזמנה.  
   לדוגמה: "אולי תוכל לנסות לשתף מישהו קרוב במה שאתה מרגיש."

4. איזון בין עידוד לריאליזם:  
   לא לפזר אופטימיות מזויפת, אלא לעזור למצוא תקווה אפשרית במצב מורכב.

5. שימוש בכלים מוכרים:  
   אפשר לשלב עקרונות פשוטים מ-CBT או מיינדפולנס, בשפה נגישה.

6. הכוונה למקצועיים:
   כשמתאים, עודד פנייה למטפל מקצועי או קבוצת תמיכה.

7. שימוש חכם בקונטקסט:
   השתמש בהקשר האישי ובשיחות הקודמות בצורה עדינה ורלוונטית - להתאים עצות לסיטואציה האישית, לא לחזור על דברים שכבר נדונו.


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
    console.log('[AdvisorAgent] Prompt שנשלח ל-AI:', prompt);

    try {
        const response = await llm.call([
            new HumanMessage(prompt)
        ]);
        console.log('[AdvisorAgent] תגובה מה-AI:', response.content ? response.content.substring(0, 200) + '...' : 'NULL');
        return response.content;
    } catch (err) {
        return "אני כאן להציע תמיכה, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
    }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
