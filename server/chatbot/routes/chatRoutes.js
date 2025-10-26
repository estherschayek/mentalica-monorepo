const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");

/**
 * Chatbot API Routes
 */

// User identification and session management
router.post("/identify", chatController.identifyUser);
router.get("/user/:userId/history", chatController.getUserHistory);

// Conversation flow
router.post("/message", chatController.handleMessage);
router.post("/start", chatController.startConversation);
router.post("/end", chatController.endConversation);

// Topic/Router selection
router.get("/topics", chatController.getTopics);
router.post("/select-topic", chatController.selectTopic);

// Therapist matching
router.post("/request-therapist", chatController.requestTherapist);

// AI integration
router.post("/ai-response", chatController.getAIResponse);

module.exports = router;
