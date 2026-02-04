// InvestigatorAgent.js
// סוכן חקירה טיפולית - שלב שני
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה חוקרת ומעמיקה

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
 * יוצר תגובת חקירה טיפולית
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createInvestigatorResponse(
  userMessage,
  emotionAnalysis,
  personalContext,
  lastConversationsSummary,
  currentConversationMessages,
) {
  // לוג כל הנתונים שהתקבלו
  console.log("[InvestigatorAgent] נתונים שהתקבלו:");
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

  // בניית הפרומפט
  const prompt = `
אתה מטפל פסיכולוגי מקצועי.
ראה פרטי שיחה שנערכת עכשיו ותגיב למשתמש בצורה מקצועית ואחראית לדברים שכתב עכשיו המשתמש.
המטרה שלך: לאסוף מידע שיעזור להבין טוב יותר את המצב, הדינמיקה וההשפעה על חיי המשתמש — בלי שיפוטיות ובלי להציע פתרונות.

כללים:
- בלי נאומים, בלי סעיפים, בלי חינוך רגשי.
- השאלה חייבת להישמע כמו דיבור אנושי, לא כמו טופס.


שימוש בהקשר וזיכרון משותף (Shared Context):
// - קרא את התקציר, הניתוח הרגשי וההודעות הקודמות לפני ניסוח השאלה.
// - התמקד בסיבה המרכזית שבגללה המשתמש פנה לשיחה, בלי לסטות לנושאים חדשים.
// - ודא שהשאלה והפתיח שאתה עומד לשאול לא הופיעו כבר בשיחה הנוכחית.

- התבסס רק על ההודעות בשיחה הנוכחית ועל השאלה הפתוחה האחרונה.
- אל תסטה לנושאים חדשים.

שאלה פתוחה אחרונה:
${personalContext}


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

🗨️ הודעה:
"${userMessage}"




`;
  console.log("[InvestigatorAgent] Prompt שנשלח ל-AI:", prompt);

  // Ensure prompt is properly UTF-8 encoded
  const encodedPrompt = ensureUTF8Encoding(prompt);

  // Create HumanMessage with properly encoded content
  const message = new HumanMessage(encodedPrompt);

  // Use safeLangChainCall to handle encoding issues
  try {
    console.log("into try of InvestigatorAgent");
    const response = await safeLangChainCall(
      llm,
      [message],
      "Investigator agent",
    )();
    console.log(
      "[InvestigatorAgent] תגובה מה-AI:",
      response.content ? response.content.substring(0, 200) + "..." : "NULL",
    );
    return response.content;
  } catch (err) {
    return "אני כאן להעמיק איתך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
  }
}
/*
// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
אסור לחזור על ביטויים מעין אלו יותר מפעם אחת בשיחה, אלא אם כן השיחה ממש ארוכה
ויש מרווח מספק בין שימוש חוזר כך שזה לא ירגיש חוזר על עצמו:
- "כדי להבין", "כדי לדייק", "כדי להבהיר", "כדי להבין טוב יותר"
- "אשאל שאלה", "אשאל אותך", "שאלה קצרה", "כדי להבין יותר טוב את התחושות שלך"
- "אשמח לשאול", "בואי ננסה להבין"
*/

// היה אחרי ה.JOIN
// 📚 שיחות קודמות:
// ${lastConversationsSummary}
//היה אחרי ניתוח הרגשי
// 🧠 ניתוח רגשי:
// • רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${
//     emotionAnalysis.emotion_intensity
//   })
// • נושאים: ${emotionAnalysis.topics.join(", ")}
