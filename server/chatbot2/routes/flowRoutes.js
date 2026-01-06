// server/chatbot2/routes/flowRoutes.js
const express = require("express");
const router = express.Router();
const flowController = require("../controllers/flowController");

router.post("/init", flowController.initFlow);
router.get("/:chatId/next", flowController.nextAction);
router.post("/:chatId/answer", flowController.answerAction);

module.exports = router;
