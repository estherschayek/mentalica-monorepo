// const express = require("express");
// const router = express.Router();
// const {
//   getNotificationStatus,
//   postFeedback,
//   webhookUpdateStatus,
//   getAllNotifications,
//   getAllFeedbacks,
// } = require("../controllers/notificationController");
// // מגדיר את ראוט ה-GET לסטטוס של הודעה לפי ID
// router.get("/:id/status", getNotificationStatus);
// // מגדיר את ראוט ה-POST למשוב
// router.post("/feedback", postFeedback);
// // ראוט שה-Worker יכול לקרוא לו (דרך Webhook) כדי לעדכן סטטוס של הודעה
// router.post("/webhook", webhookUpdateStatus);
// router.get("/all", getAllNotifications);
// router.get("/feedbacks", getAllFeedbacks);

// module.exports = router;

const express = require("express");
const router = express.Router();
const {
  createValidators,
  replyValidators,
} = require("../validators/notificationValidators");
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
  getDetailsMsgById,
  getStatusByShortId,
  getTemplatesByKey,
  getMetrics,

  getNotificationStatus,
  postFeedback,
  webhookUpdateStatus,
  getAllNotifications,
  getAllFeedbacks,
} = require("../controllers/notificationController");

router.get("/:id/status", getNotificationStatus); // מגדיר את ראוט ה-GET לסטטוס של הודעה לפי ID
router.post("/webhook", webhookUpdateStatus); // ראוט שה-Worker יכול לקרוא לו (דרך Webhook) כדי לעדכן סטטוס של הודעה
router.get("/all", getAllNotifications);

router.post("/feedback", postFeedback); // מגדיר את ראוט ה-POST למשוב
router.get("/feedbacks", getAllFeedbacks);

router.post("/messages", createValidators, createMessage);
router.get("/messages/:id", getMessageById);
router.get("/messages/by-short/:shortId", getMessageByShortId);
router.post("/messages/:id/reply", replyValidators, postReply); //תגובה להודעה

router.get("/threads/:id", getThreadsById); //כל ההודעות בשרשור
router.get("/enums", getEnums); //זה מה שמזין את ה-dropdown-ים במסך “שליחת הודעה”.

// Status
router.get("/messages/:id/status", getDetailsMsgById);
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
