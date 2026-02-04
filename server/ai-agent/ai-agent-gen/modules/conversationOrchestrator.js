//קובץ שאפרת קוריאט יצרה עבור שינוי של יפתח
// ==========================================
// 🧭 Conversation Orchestrator (Manager Agent)
// תפקיד: להעביר בין הסוכנים בלבד לפי רצף קבוע
// 1) Listener
// 2) Investigator
// 3) Advisor
// 4+) Investigator <-> Advisor
// ==========================================

import { createListenerResponse } from "./ListenerAgent.js";
import { createInvestigatorResponse } from "./InvestigatorAgent.js";
import { createAdvisorResponse } from "./AdvisorAgent.js";

//סופר כמה הודעות USER כבר היו בשיחה הנוכחית
export function countUserTurns(currentConversationMessages = []) {
  if (!Array.isArray(currentConversationMessages)) return 0;
  return currentConversationMessages.filter((m) => m?.type === "user").length;
}

/**
 * חוקי הניתוב הקבועים:
 * הודעה 1 -> listener
 * הודעה 2 -> investigator
 * הודעה 3 -> advisor
 * הודעה 4+ -> alternating investigator/advisor
 *
 * שימי לב: messageIndex הוא "מספר הודעות המשתמש שכבר קיימות"
 * כלומר: לפני ההודעה הראשונה = 0
 */
export function decideNextAgentByFixedFlow(messageIndex) {
  if (messageIndex === 0) return "listener";
  if (messageIndex === 1) return "investigator";
  if (messageIndex === 2) return "advisor";

  // מהנקודה הזו והלאה: Investigator <-> Advisor
  // messageIndex=3 => הודעה 4 => investigator
  // messageIndex=4 => הודעה 5 => advisor
  // messageIndex=5 => הודעה 6 => investigator
  return messageIndex % 2 === 1 ? "investigator" : "advisor";
}

// מפעיל את הסוכן שנבחר ומחזיר את התשובה שלו
export async function runAgent({
  agentName,
  userMessage,
  emotionAnalysis,
  personalContext,
  lastConversationsSummary,
  currentConversationMessages,
}) {
  switch (agentName) {
    case "listener":
      return await createListenerResponse(
        userMessage,
        emotionAnalysis,
        personalContext,
        lastConversationsSummary,
        currentConversationMessages,
      );

    case "investigator":
      return await createInvestigatorResponse(
        userMessage,
        emotionAnalysis,
        personalContext,
        lastConversationsSummary,
        currentConversationMessages,
      );

    case "advisor":
      return await createAdvisorResponse(
        userMessage,
        emotionAnalysis,
        personalContext,
        lastConversationsSummary,
        currentConversationMessages,
      );

    default:
      // fallback בטוח
      return await createListenerResponse(
        userMessage,
        emotionAnalysis,
        personalContext,
        lastConversationsSummary,
        currentConversationMessages,
      );
  }
}
