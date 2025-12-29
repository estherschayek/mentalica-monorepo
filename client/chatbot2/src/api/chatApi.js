


import axios from "axios";

const API_ROOT =
  import.meta.env.VITE_CHATBOT_API_URL || "http://localhost:3004";

// helper אחיד
const unwrap = async (promise) => {
  try {
    const { data } = await promise;
    return data;
  } catch (err) {
    const status = err?.response?.status;
    const data = err?.response?.data;

    return {
      success: false,
      status,
      ...data,
      error: data?.error || err?.message || "Request failed",
    };
  }
};

// ======================
// CHAT
// ======================

// פתיחת שיחה (פעם אחת בלבד!)
export const startConversation = async ({
  userId,
  topic,
  ipAddress,
}) => {
  return unwrap(
    axios.post(`${API_ROOT}/api/chat/start`, {
      userId,
      topic,
      ipAddress,
    })
  );
};

// שליחת הודעה
export const sendMessage = async ({ chatId, message }) => {
  return unwrap(
    axios.post(`${API_ROOT}/api/chat/message`, {
      chatId,
      message,
    })
  );
};

// קבלת תגובת AI
export const getAIResponse = async ({ message, context, chatId }) => {
  return unwrap(
    axios.post(`${API_ROOT}/api/chat/ai-response`, {
      message,
      context,
      chatId,
    })
  );
};

// בקשת מטפל (אם יש לך endpoint כזה)
export const requestTherapist = async (chatId, userId) => {
  return unwrap(
    axios.post(`${API_ROOT}/api/chat/request-therapist`, {
      chatId,
      userId,
    })
  );
};

