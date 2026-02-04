// server/chatbot/routes/flowRoutes.js
const express = require("express");
const router = express.Router();
const flowController = require("../controllers/flowController");

// POST /api/flow/match
// Find flows matching topic, subtopic, age (from birthYear), and gender
// router.post("/match", flowController.getFlowByTopicAgeGender);
router.post("/match", flowController.getFlowByAgeGender);

// Flow execution routes
router.post("/init", flowController.initFlow);
router.get("/:chatId/next", flowController.nextAction);
router.post("/:chatId/answer", flowController.answerAction);
router.post("/:chatId/ai-answer", flowController.aiAnswer);
router.post("/:chatId/ai-answer/stream", flowController.aiAnswerStream);

module.exports = router;
