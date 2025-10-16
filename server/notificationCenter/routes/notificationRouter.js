const express = require("express");
const router = express.Router();
const {
  createValidators,
  replyValidators,
} = require("../src/validators/notificationValidators");

const {
  createMessage,
  getMessageById,
  getMessageByShortId,
  postReply,
  getThreadsById,
  getEnums,
  getTemplates,
  postTemplates,
  putTemplates,
  deleteTemplates,
  postTemplatesRender,
  getStatusById,
  getStatusByShortId,
  getTemplatesByKey,
  getMetrics,
} = require("../controllers/notificationController");

router.post("/messages", createValidators, createMessage);
router.get("/messages/:id", getMessageById);
router.get("/messages/by-short/:shortId", getMessageByShortId);
router.post("/messages/:id/reply", replyValidators, postReply); //תגובה להודעה

router.get("/threads/:id", getThreadsById); //כל ההודעות בשרשור
router.get("/enums", getEnums); //זה מה שמזין את ה-dropdown-ים במסך “שליחת הודעה”.

// Status
router.get("/messages/:id/status", getStatusById);
router.get("/messages/by-short/:shortId/status", getStatusByShortId);

// Admin Templates
router.get("/templates", getTemplates);
router.post("/templates", postTemplates);
router.put("/templates/:id", putTemplates);
router.delete("/templates/:id", deleteTemplates);
router.get("/templates/by-key/:key", getTemplatesByKey); // (נוח ל-UI  - לצורך טעינת שדות).
router.post("/templates/render", postTemplatesRender); //— קבלת תצוגה מקדימה

// Metrics
router.get("/metrics", getMetrics);

module.exports = router;
