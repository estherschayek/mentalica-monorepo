const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const mongoose = require("mongoose");

// ייבוא הפונקציות מה־controller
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

// helper: בדיקת אובייקטID תקין
const isObjectId = (v) => !v || mongoose.isValidObjectId(v);

//בודק את גוף הבקשה בעת יצירת הודעה חדשה:
const createValidators = [
  body("typeCode").isString().notEmpty(),
  body("type").isString().notEmpty(),
  body("module").isString().notEmpty(),
  body("channel").optional().isString(),
  body("targetEmail")
    .if(body("channel").equals("email"))
    .exists()
    .bail()
    .isEmail(),
  body("targetEmail").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("sendAt").optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body("threadId")
    .optional({ nullable: true, checkFalsy: true })
    .custom(isObjectId),
  body("relatedIds").optional({ nullable: true }).isArray(),
  body("relatedIds.*").optional({ nullable: true }).custom(isObjectId),
];

//בודק את גוף הבקשה עבור תגובה להודעה קודמת:
const replyValidators = [
  param("id").custom(isObjectId),
  body("typeCode").isString().notEmpty(),
  body("type").optional({ nullable: true, checkFalsy: true }).isString(),
  body("module").isString().notEmpty(),
  body("channel").optional({ nullable: true, checkFalsy: true }).isString(),
  body("targetEmail")
    .if(body("channel").equals("email"))
    .exists()
    .bail()
    .isEmail(),
  body("targetEmail").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("sendAt").optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body("relatedIds").optional().isArray(),
  body("relatedIds.*").optional().custom(isObjectId),
];

const TYPES = [
  {
    code: "user_register_confirm",
    label: "אישור רישום משתמש",
    module: "users",
  },
  {
    code: "therapist_register_confirm",
    label: "אישור רישום מטפל",
    module: "therapists",
  },
  {
    code: "video_session_reminder",
    label: "תזכורת לשיחת וידאו",
    module: "video_calls",
  },
  {
    code: "group_session_invite",
    label: "זימון לשיחה קבוצתית",
    module: "group_calls",
  },
  { code: "site_to_user", label: "הודעה מהאתר למשתמש", module: "site" },
];

const validators = [
  body("typeCode").isString().notEmpty(),
  body("type").isString().notEmpty(),
  body("module").isString().notEmpty(),
  body("channel").optional().isString(),
  // אם ערוץ email — אימייל חובה ותקין

  body("targetEmail")
    .if(body("channel").equals("email"))
    .exists()
    .bail()
    .isEmail(),
  // אחרת, אם נשלח targetEmail אבל ריק/לא תקין – להתעלם מריק, ולבדוק אם לא ריק
  body("targetEmail").optional({ nullable: true, checkFalsy: true }).isEmail(),
  // כאן הקסם: נתעלם אם ריק/NULL; אם לא ריק – חייב ISO-8601
  body("sendAt").optional({ nullable: true, checkFalsy: true }).isISO8601(),

  // סעיף 8 – שרשור:
  body("threadId")
    .optional({ nullable: true, checkFalsy: true })
    .custom(isObjectId)
    .withMessage("threadId must be a valid ObjectId"),
  body("relatedIds")
    .optional({ nullable: true })
    .isArray()
    .withMessage("relatedIds must be an array"),
  body("relatedIds.*")
    .optional({ nullable: true })
    .custom(isObjectId)
    .withMessage("each relatedId must be a valid ObjectId"),
];

// POST /notification/messages – יצירת הודעה (כולל שרשור אופציונלי)
router.post("/messages", createValidators, createMessage);

// GET /notification/messages/:id – שליפת הודעה לפי _id
router.get("/messages/:id", getMessageById);

// GET /notification/messages/by-short/:shortId – שליפת הודעה לפי shortId
router.get("/messages/by-short/:shortId", getMessageByShortId);

// POST /notification/messages/:id/reply – יצירת תגובה להודעה קודמת
router.post("/messages/:id/reply", replyValidators, postReply);

// GET /notification/threads/:id מחזיר את כל הודעות השרשור עבור הודעה נתונה (או השורש שלה):
router.get("/threads/:id", getThreadsById);

//מחזיר ל-Frontend את ה”מילונים“ למסכים:
//זה מה שמזין את ה-dropdown-ים במסך “שליחת הודעה”.
// GET  /notification/enums
router.get("/enums", getEnums);

//סטטוסים

// GET /notification/messages/:id/status // מחזיר סטטוס ותמצית לפי Id
router.get("/messages/:id/status", getStatusById);

// GET /notification/messages/by-short/:shortId/status    מחזיר סטטוס ותמצית לפי ShortId
router.get("/messages/by-short/:shortId/status", getStatusByShortId);

// ניהול תבניות (Admin Templates) /////////////////

// GET /notification/templates מחזיר את כל התבניות (למסך ניהול/בדיקות).
router.get("/templates", getTemplates);

// POST /notification/templates
router.post("/templates", postTemplates);

// PUT /notification/templates/:id  עדכון תבנית לפי _id.
router.put("/templates/:id", putTemplates);

// DELETE /notification/templates/:id  מחיקת תבנית לפי _id.
router.delete("/templates/:id", deleteTemplates);

// GET /notification/templates/by-key/:key  שליפת תבנית יחידה לפי ה-key שלה (נוח ל-UI לצורך טעינת שדות).
router.get("/templates/by-key/:key", getTemplatesByKey);

// POST /notification/templates/render  — קבלת תצוגה מקדימה
router.post("/templates/render", postTemplatesRender);
//Preview: מקבל { templateKey, payload }, מרנדר Handlebars ומחזיר { title, bodyHtml } בלי לשמור DB. מיועד לתצוגה מקדימה ב-UI.

// GET /notification/metrics
router.get("/metrics", getMetrics);

module.exports = router;
