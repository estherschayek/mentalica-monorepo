import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004/api/chat';

/**
 * Chatbot API Client
 * Handles all communication with the chatbot backend
 */

/**
 * Send OTP code to email
 */
export const sendOTP = async (email) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/send-otp`, { email });
    console.log('OTP sent response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error sending OTP:', error);
    throw error;
  }
};

/**
 * Verify OTP code and identify/create user
 */
export const verifyOTP = async (email, code, additionalData = {}) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/verify-otp`, {
      email,
      code,
      ...additionalData,
    });
    return response.data;
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};

/**
 * Identify user by IP or create new patient (legacy)
 */
export const identifyUser = async (userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/identify`, userData);
    return response.data;
  } catch (error) {
    console.error('Error identifying user:', error);
    throw error;
  }
};

/**
 * Get user's chat history
 */
export const getUserHistory = async (userId, limit = 10) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user/${userId}/history`, {
      params: { limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user history:', error);
    throw error;
  }
};

/**
 * Start a new conversation
 */
export const startConversation = async (userId, topic, ipAddress) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/start`, {
      userId,
      topic,
      ipAddress,
    });
    return response.data;
  } catch (error) {
    console.error('Error starting conversation:', error);
    throw error;
  }
};

/**
 * Send a message in the conversation
 */
export const sendMessage = async (chatId, message, actionType, wordCount) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/message`, {
      chatId,
      message,
      actionType,
      wordCount,
    });
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * End the conversation
 */
export const endConversation = async (chatId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/end`, {
      chatId,
    });
    return response.data;
  } catch (error) {
    console.error('Error ending conversation:', error);
    throw error;
  }
};

/**
 * Get available topics
 */
export const getTopics = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/topics`);
    return response.data;
  } catch (error) {
    console.error('Error fetching topics:', error);
    throw error;
  }
};

/**
 * Select a topic for conversation
 */
export const selectTopic = async (userId, topic) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/select-topic`, {
      userId,
      topic,
    });
    return response.data;
  } catch (error) {
    console.error('Error selecting topic:', error);
    throw error;
  }
};

/**
 * Request therapist matching
 */
export const requestTherapist = async (chatId, userId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/request-therapist`, {
      chatId,
      userId,
    });
    return response.data;
  } catch (error) {
    console.error('Error requesting therapist:', error);
    throw error;
  }
};

/**
 * Get AI response for open-ended question
 */
export const getAIResponse = async (message, context) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/ai-response`, {
      message,
      context,
    });
    return response.data;
  } catch (error) {
    console.error('Error getting AI response:', error);
    throw error;
  }
};

/**
 * Calculate word count from a string
 */
export const calculateWordCount = (text) => {
  if (!text || typeof text !== 'string') return 0;
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

/**
 * Get next action in conversation flow
 */
export const getNextAction = async (chatId, currentActionId, userResponse = null) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/next-action`, {
      chatId,
      currentActionId,
      userResponse,
    });
    return response.data;
  } catch (error) {
    console.error('Error getting next action:', error);
    throw error;
  }
};

/**
 * Get full conversation flow by topic
 */
export const getFlowByTopic = async (topic) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/flow/${encodeURIComponent(topic)}`);
    return response.data;
  } catch (error) {
    console.error('Error getting flow by topic:', error);
    throw error;
  }
};

/**
 * Get user's IP address
 */
export const getUserIP = async () => {
  try {
    const response = await axios.get('https://api.ipify.org?format=json');
    return response.data.ip;
  } catch (error) {
    console.error('Error getting IP:', error);
    return null;
  }
};

export default {
  sendOTP,
  verifyOTP,
  identifyUser,
  getUserHistory,
  startConversation,
  sendMessage,
  endConversation,
  getTopics,
  selectTopic,
  requestTherapist,
  getAIResponse,
  getNextAction,
  getFlowByTopic,
  calculateWordCount,
  getUserIP,
};
