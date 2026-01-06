// server/routes/chatRoutes.js
const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");

router.post("/start", chatController.startConversation);
router.post("/message", chatController.handleMessage);
router.post("/ai-response", chatController.getAIResponse);
// router.post("/start", chatController.startConversation);
// router.post("/message", chatController.handleMessage);
module.exports = router;
