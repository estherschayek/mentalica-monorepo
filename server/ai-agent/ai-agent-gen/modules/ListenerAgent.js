// ListenerAgent.js
// סוכן הקשבה אמפתית - שלב ראשון
// מקבל קונטקסט, ניתוח רגשי, ומחזיר תגובה אמפתית ממוקדת הקשבה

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
 * יוצר תגובה אמפתית ממוקדת הקשבה
 * @param {string} userMessage
 * @param {object} emotionAnalysis
 * @param {string} personalContext
 * @param {string} lastConversationsSummary - תקציר שיחות קודמות
 * @param {Array} currentConversationMessages - כל השיחה הנוכחית (אם קיימת)
 * @returns {Promise<string>}
 */
export async function createListenerResponse(
  userMessage,
  emotionAnalysis,
  personalContext,
  lastConversationsSummary,
  currentConversationMessages,
) {
  // לוג כל הנתונים שהתקבלו
  console.log("[ListenerAgent] נתונים שהתקבלו:");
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

  // בניית prompt מקצועי לסוכן הקשבה

  const prompt = `אתה מטפל פסיכולוגי מקצועי.
ראה פרטי שיחה שנערכת עכשיו ותגיב למשתמש בצורה מקצועית ואחראית לדברים שכתב עכשיו המשתמש.
  המטרה שלך: ליצור אמפתיה ותיקוף. ללא שיפוטיות, כדי שהמשתמש ירגיש שרואים ושומעים אותו  

🎯 עקרונות פעולה:

- אל תיתן עצות. אל תנסה לפתור את הבעיה. אל תאבחן.
- טון: רך, מכיל, רגוע, אנושי ולא טכני. אל תזכיר "סוכן", "מערכת", "פרומפט" או כל פרט טכני.
- שמור על שפה שמעצימה את המשתמש (כוחות/יכולת/התמודדות), בלי להעצים את הקושי.

הקשר וזיכרון משותף (Shared Context):
- קרא את התקציר וההקשר שמופיעים למטה והשתמש בהם בעדינות כדי להיות עקבי.
- ודא שהשאלה והפתיח שאתה עומד לשאול לא הופיעו כבר בשיחה הנוכחית.
- אם חסר מידע, שאל.

איך לענות:
1) שיקוף רגשי: זהה את הרגש המרכזי ושקף אותו במשפט אחד 
2) תיקוף: הוסף משפט שמנרמל/מאשר את החוויה


👤 הקשר אישי:
${personalContext}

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

🗨️ הודעה:
"${userMessage}"
`;
  console.log("[ListenerAgent] Prompt שנשלח ל-AI:", prompt);

  console.log(
    "🔑 OpenAI Key:",
    process.env.OPENAI_API_KEY ? "Loaded" : "Missing",
  );

  // Ensure prompt is properly UTF-8 encoded
  const encodedPrompt = ensureUTF8Encoding(prompt);

  // Create HumanMessage with properly encoded content
  const message = new HumanMessage(encodedPrompt);

  // Use safeLangChainCall to handle encoding issues
  try {
    const response = await safeLangChainCall(
      llm,
      [message],
      "Listener agent",
    )();
    console.log(
      "[ListenerAgent] תגובה מה-AI:",
      response.content ? response.content.substring(0, 200) + "..." : "NULL",
    );
    return response.content;
  } catch (err) {
    return "אני כאן להקשיב ולתמוך, אך כרגע יש תקלה טכנית. נסה שוב בעוד רגע.";
  }
}

// הערה: ניתן להרחיב את הפונקציה לפי עקרונות טיפוליים נוספים.
//עכשיו תכתוב תגובה קצרה (2–5 משפטים), אמפתית ומכילה, ואז שאלה פתוחה אחת.

// 🧠 ניתוח רגשי:
// • רגש עיקרי: ${emotionAnalysis.dominant_emotion} (${
//     emotionAnalysis.emotion_intensity
//   })
// • נושאים: ${emotionAnalysis.topics.join(", ")}

// אחרי הקשר אישי
// 📚 שיחות קודמות:
// ${lastConversationsSummary}
