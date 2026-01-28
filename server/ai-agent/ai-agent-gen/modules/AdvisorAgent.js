// AdvisorAgent.js
// סוכן ייעוץ ותמיכה - שלב שלישי
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה ייעוצית ותומכת

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import {
  ensureUTF8Encoding,
  withEncodingErrorHandling,
  safeLangChainCall,
} from "./textEncodingUtils.js";

const llm = new ChatOpenAI({
  temperature: 0.7,
  modelName: "gpt-4o",
  apiKey: process.env.OPENAI_API_KEY,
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
export async function createAdvisorResponse(
  userMessage,
  emotionAnalysis,
  personalContext,
  lastConversationsSummary,
  currentConversationMessages,
) {
  // לוג כל הנתונים שהתקבלו
  console.log("[AdvisorAgent] נתונים שהתקבלו:");
  console.log(
    "- userMessage:",
    userMessage ? `"${userMessage.substring(0, 100)}..."` : "NULL",
  );
  console.log(
    "- emotionAnalysis:",
    emotionAnalysis ? JSON.stringify(emotionAnalysis, null, 2) : "NULL",
  );
  console.log(
    "- personalContext:",
    personalContext ? `"${personalContext.substring(0, 200)}..."` : "NULL",
  );
  console.log(
    "- lastConversationsSummary:",
    lastConversationsSummary
      ? `"${lastConversationsSummary.substring(0, 200)}..."`
      : "NULL",
  );
  console.log(
    "- currentConversationMessages:",
    currentConversationMessages
      ? `${currentConversationMessages.length} הודעות`
      : "NULL",
  );

  const prompt = `
אתה יועץ בתמיכה נפשית.
תפקידך: להציע כלים והתערבויות עדינות להתמודדות, בקצב שמתאים למשתמש.

כללי יסוד:
- טון: תומך, רגוע, לא שיפוטי ולא מטיף.
- אל תאבחן ואל תבטיח תוצאות.

מבנה התגובה:
1) משפט קצר שמתחבר למה שהמשתמש שיתף.
2) בדיקת מוכנות: שאלה קצרה שמוודאת פתיחות לעזרה מעשית.
3) אם יש פתיחות – הצע כלי אחד קטן

שימוש בהקשר (Shared Context):
- קרא את התקציר והשיחות הקודמות לפני ניסוח ההצעה.
- אל תחזור על כלים שכבר הוצעו.
- התאם את ההצעה למצב האישי של המשתמש.

במצבי מצוקה גבוהה:
- הצע בעדינות פנייה לאיש מקצוע אנושי כחלק מהתמיכה.

🧠 ניתוח רגשי:
• רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${emotionAnalysis.emotion_intensity})
• נושאים: ${emotionAnalysis.topics.join(", ")}

👤 הקשר אישי:
${personalContext}

📚 שיחות קודמות:
${lastConversationsSummary}

 שים לב לענות בהתאם להקשר השיחה, התמקד סביב הסיבה המרכזית בשלה פנה המטופל לשיחה.  
🗨️ הודעות בשיחה הנוכחית:
${currentConversationMessages
  .map((msg) => {
    // זיהוי סוג ההודעה לפי מבנה הנתונים החדש
    let agentType;
    if (msg.type === "user") {
      agentType = "משתמש";
    } else {
      // הודעות AI לפי השלב שבו נוצרו
      const step = msg.metadata?.step;
      switch (step) {
        case "listener":
          agentType = "מקשיב";
          break;
        case "investigator":
          agentType = "מתשאל";
          break;
        case "advisor":
          agentType = "יועץ";
          break;
        default:
          agentType = "AI";
      }
    }
    return `[${agentType}]: ${msg.content}`;
  })
  .join("\n")}

🗨️ הודעה נוכחית:
"${userMessage}"

🚨 תזכורת חשובה: 
התמקד רק בנקודה אחת! אל תשלב כמה נושאים. המטרה היא שיחה מתקדמת על פני כמה תגובות.
`;
  console.log("[AdvisorAgent] Prompt שנשלח ל-AI:", prompt);

  // Ensure prompt is properly UTF-8 encoded
  const encodedPrompt = ensureUTF8Encoding(prompt);

  // Create HumanMessage with properly encoded content
  const message = new HumanMessage(encodedPrompt);

  // Use safeLangChainCall to handle encoding issues
  try {
    const response = await safeLangChainCall(llm, [message], "Advisor agent")();
    console.log(
      "[AdvisorAgent] תגובה מה-AI:",
      response.content ? response.content.substring(0, 200) + "..." : "NULL",
    );
    return response.content;
  } catch (err) {
    return "אני כאן להציע תמיכה, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
  }
}
