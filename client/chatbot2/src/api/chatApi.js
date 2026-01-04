import axios from "axios";

const API_ROOT = import.meta.env.VITE_CHATBOT_API_URL || "http://localhost:3004";

// בקשת מטפל (אם יש לך endpoint כזה)
export const requestTherapist = async (chatId, userId) => {
  return unwrap(
    axios.post(`${API_ROOT}/api/chat/request-therapist`, {
      chatId,
      userId,
    })
  );
};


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
// FLOW
// ======================
export const initFlow = async ({ chatId, flowId }) => {
  return unwrap(axios.post(`${API_ROOT}/api/flow/init`, { chatId, flowId }));
};

export const getNextAction = async (chatId) => {
  return unwrap(axios.get(`${API_ROOT}/api/flow/${chatId}/next`));
};

export const answerAction = async ({ chatId, ...payload }) => {
  return unwrap(axios.post(`${API_ROOT}/api/flow/${chatId}/answer`, payload));
};

// ======================
// CHAT (לא חובה למשימה שלך כרגע)
// ======================
export const startConversation = async ({ userId, topic, ipAddress }) => {
  return unwrap(axios.post(`${API_ROOT}/api/chat/start`, { userId, topic, ipAddress }));
};

export const sendMessage = async ({ chatId, message }) => {
  return unwrap(axios.post(`${API_ROOT}/api/chat/message`, { chatId, message }));
};

export const getAIResponse = async ({ message, context, chatId }) => {
  return unwrap(axios.post(`${API_ROOT}/api/chat/ai-response`, { message, context, chatId }));
};
