// תפקיד: להעביר בין הסוכנים בלבד לפי רצף קבוע
// 1) listener, 2) investigator, 3) advisor, 4+) investigator/advisor

import {
  createNewConversation,
  addMessageToConversation,
  getConversation,
} from "./conversationStore.js";

import {
  countUserTurns,
  decideNextAgentByFixedFlow,
  runAgent,
} from "./conversationOrchestrator.js";

const safeEmotionAnalysis = {
  dominant_emotion: "לא זוהה",
  emotion_intensity: "בינונית",
  topics: [],
  keywords: [],
  urgency_level: "נמוכה",
  therapeutic_needs: [],
  confidence: 0.0,
  source: "orchestrator-only",
};

//API ראשי: יוצר/ממשיך שיחה + מנתב לסוכן לפי מספר תורות המשתמש
export async function createEmpathicResponse(
  userId,
  userMessage,
  conversationId = null,
) {
  // 1) טען/צור שיחה כדי לספור תורות
  let currentConversationId = conversationId;
  let conversation = null;

  if (currentConversationId) {
    conversation = await getConversation(currentConversationId);
    if (!conversation) currentConversationId = null;
  }

  if (!currentConversationId) {
    currentConversationId = await createNewConversation(userId);
    conversation = await getConversation(currentConversationId);
  }

  //מביא את הודעות השיחה כדי לדעת באיזה תור אנחנו
  const currentConversationMessages = Array.isArray(conversation?.messages)
    ? conversation.messages
    : [];

  // 2) קבע סוכן לפי מספר תורות משתמש
  const userTurnsSoFar = countUserTurns(currentConversationMessages);
  const agentName = decideNextAgentByFixedFlow(userTurnsSoFar);

  //לדמו
  const lastAgentMsg = [...currentConversationMessages]
    .reverse()
    .find((m) => m.type === "agent");

  const safePersonalContext = lastAgentMsg
    ? `שאלה פתוחה אחרונה: ${lastAgentMsg.content}`
    : "";
  //לדמו
  //const safePersonalContext = "";
  const safeLastConversationsSummary = "";

  // 3) הפעל סוכן (בלי רגש/קונטקסט) עם המחלקה החדשה שהוספתי
  // מחלקת ConversationOrchestrator.js
  //מספקים safeEmotionAnalysis רק כדי שהסוכנים לא ייפלו, זה לא באמת ניתוח רגש
  const agentResponse = await runAgent({
    agentName,
    userMessage,
    emotionAnalysis: safeEmotionAnalysis,
    personalContext: safePersonalContext,
    lastConversationsSummary: safeLastConversationsSummary,
    currentConversationMessages,
  });

  // 4) שמור למסד באופן מינימלי (רק כדי שבפעם הבאה יהיה ניתן לספור שוב תורות )
  await addMessageToConversation(currentConversationId, {
    type: "user",
    content: userMessage,
    metadata: { step: agentName },
  });

  await addMessageToConversation(currentConversationId, {
    type: "agent",
    content: agentResponse,
    metadata: { step: agentName },
  });

  return {
    response: agentResponse,
    conversationId: currentConversationId,
    agentName,
    conversationSaved: true,
  };
}

// כדי לא לשבור את ה-routes הקיימים:
// continueConversation פשוט קורא ל-createEmpathicResponse
export async function continueConversation(
  userId,
  conversationId,
  userMessage,
) {
  return createEmpathicResponse(userId, userMessage, conversationId);
}

// סטאב מינימלי - אם ה-routes משתמשים בזה.
// אפשר להרחיב בעתיד, כרגע רק מחזיר הודעה.
export async function endConversation(
  userId,
  conversationId,
  userFeedback = null,
) {
  return {
    message: "השיחה הסתיימה (מצב מינימלי - ללא סיכום/סטטיסטיקות).",
    conversationId,
    userFeedback,
  };
}

/**
 * סטאב מינימלי - אם יש UI שמנסה לקרוא לזה.
 */
export async function getUserConversationsList(userId, limit = 50) {
  return [];
}

/**
 * סטאב מינימלי - אם יש UI שמנסה לקרוא לזה.
 */
export async function getPersonalInsights(userId) {
  return {
    userId,
    note: "מצב מינימלי - ללא תובנות/אנליטיקה.",
  };
}

/**
 * סטאב מינימלי - אם קוד אחר קורא לזה.
 */
export async function initializeAdvancedSystem() {
  return { success: true, note: "מצב מינימלי - אין אתחול מתקדם." };
}

/**
 * סטאב מינימלי - אם קוד אחר קורא לזה.
 */
export async function performMaintenance() {
  return { note: "מצב מינימלי - אין תחזוקה." };
}

/**
 * סטאב מינימלי - אם קוד אחר קורא לזה.
 */
export async function findActiveConversation(userId) {
  return null;
}

/**
 * סטאב מינימלי - אם קוד אחר קורא לזה.
 */
export async function saveConversationState(
  conversationId,
  additionalData = {},
) {
  return true;
}

/**
 * סטאב מינימלי - אם קוד אחר קורא לזה.
 */
export async function resumeConversationFromHistory(userId, conversationId) {
  return {
    conversationId,
    status: "resumed",
    message: "מצב מינימלי - אין שחזור מתקדם.",
  };
}
