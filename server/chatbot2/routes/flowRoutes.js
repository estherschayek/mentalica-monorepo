// server/chatbot2/routes/flowRoutes.js
const express = require("express");
const router = express.Router();
const flowController = require("../controllers/flowController");

// POST /api/flow/match
// Find flows matching topic, subtopic, age (from birthYear), and gender
router.post("/match", flowController.getFlowByTopicAgeGender);

// Flow execution routes
router.post("/init", flowController.initFlow);
router.get("/:chatId/next", flowController.nextAction);
router.post("/:chatId/answer", flowController.answerAction);

module.exports = router;
