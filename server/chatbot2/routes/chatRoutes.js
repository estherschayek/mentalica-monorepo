const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");
const { 
  generalLimiter, 
  authLimiter, 
  messageLimiter, 
  aiLimiter 
} = require("../middleware/rateLimiter");
const {
  validateSendOTP,
  validateVerifyOTP,
  validateIdentifyUser,
  validateStartConversation,
  validateSendMessage,
  validateEndConversation,
  validateSelectTopic,
  validateRequestTherapist,
  validateAIResponse,
  validateUserIdParam,
} = require("../middleware/validation");

/**
 * Chatbot API Routes with rate limiting and validation
 */

// User registration and OTP-based authentication
router.post("/register", authLimiter, chatController.registerUser);
router.post("/send-otp", authLimiter, validateSendOTP, chatController.sendOTP);
router.post("/verify-otp", authLimiter, validateVerifyOTP, chatController.verifyOTP);

// Legacy user identification (kept for backwards compatibility)
router.post("/identify", authLimiter, validateIdentifyUser, chatController.identifyUser);
router.get("/user/:userId/history", generalLimiter, validateUserIdParam, chatController.getUserHistory);

// Conversation flow (moderate limits)
router.post("/message", messageLimiter, validateSendMessage, chatController.handleMessage);
router.post("/start", generalLimiter, validateStartConversation, chatController.startConversation);
router.post("/end", generalLimiter, validateEndConversation, chatController.endConversation);

// Topic/Router selection (general limits)
router.get("/topics", generalLimiter, chatController.getTopics);
router.post("/select-topic", generalLimiter, validateSelectTopic, chatController.selectTopic);

// Therapist matching (general limits)
router.post("/request-therapist", generalLimiter, validateRequestTherapist, chatController.requestTherapist);

// AI integration (strict limits - expensive operation)
router.post("/ai-response", aiLimiter, validateAIResponse, chatController.getAIResponse);

// Conversation flow navigation (general limits)
router.post("/next-action", generalLimiter, chatController.getNextAction);
router.get("/flow/:topic", generalLimiter, chatController.getFlowByTopic);

module.exports = router;
