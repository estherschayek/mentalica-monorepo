import axios from "axios";

// Use absolute path to avoid issues when client is served from /chatbot/ subdirectory
const API_ROOT = import.meta.env.VITE_CHATBOT_API_URL || "/api/chatbot";

// בקשת מטפל (אם יש לך endpoint כזה)
export const requestTherapist = async (chatId, userId) => {
  return unwrap(
    axios.post(`${API_ROOT}/chat/request-therapist`, {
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

export const flowMatch = async ({ gender, birthYear, bestMatch = false }) => {
  return unwrap(axios.post(`${API_ROOT}/flow/match`, { birthYear, gender, bestMatch }));
};

export const initFlow = async ({ chatId, flowId }) => {
  return unwrap(axios.post(`${API_ROOT}/flow/init`, { chatId, flowId }));
};

export const getNextAction = async (chatId) => {
  return unwrap(axios.get(`${API_ROOT}/flow/${chatId}/next`));
};

export const answerAction = async ({ chatId, ...payload }) => {
  return unwrap(axios.post(`${API_ROOT}/flow/${chatId}/answer`, payload));
};

export const answerOpenQuestionAi = async ({ chatId, text }) => {
  return unwrap(axios.post(`${API_ROOT}/flow/${chatId}/ai-answer`, { text }));
};

// ======================
// CHAT (לא חובה למשימה שלך כרגע)
// ======================
export const startConversation = async ({ userId, ipAddress }) => {
  return unwrap(axios.post(`${API_ROOT}/chat/start`, { userId, ipAddress }));
};

export const sendMessage = async ({ chatId, message }) => {
  return unwrap(axios.post(`${API_ROOT}/chat/message`, { chatId, message }));
};

export const getAIResponse = async ({ message, context, chatId }) => {
  return unwrap(axios.post(`${API_ROOT}/chat/ai-response`, { message, context, chatId }));
};

export const getAllUserChats = async ({ userId }) => {
  return unwrap(axios.post(`${API_ROOT}/chat/get-all-user-chats`, { userId }));
};

export const updateChatStatus = async ({ chatId, status }) => {
  return unwrap(axios.post(`${API_ROOT}/chat/update-status`, { chatId, status }));
};