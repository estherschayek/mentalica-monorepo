const { body, param } = require("express-validator");
const mongoose = require("mongoose");

const isObjectId = (v) => !v || mongoose.isValidObjectId(v);
const e164 = /^\+[1-9]\d{7,14}$/;

// בסיס משותף ליצירה/תגובה
const baseMessageRules = [
  body("typeCode").isString().notEmpty(), // מזהה סוג – חובה
  body("type").optional({ nullable: true, checkFalsy: true }).isString(), // לא חובה (נגזר מתבנית/קוד)
  body("module").isString().notEmpty(),
  body("channel").optional({ nullable: true, checkFalsy: true }).isString(),

  // אימייל חובה רק כשערוץ email
  body("targetEmail")
    .optional({ nullable: true, checkFalsy: true })
    .isEmail()
    .bail(),
  body("targetEmail")
    .if(body("channel").equals("email"))
    .exists()
    .withMessage("targetEmail is required for email channel")
    .bail()
    .isEmail(),

  // תאריך ISO8601 אם קיים
  body("sendAt").optional({ nullable: true, checkFalsy: true }).isISO8601(),

  // שרשור וקישורים
  body("threadId")
    .optional({ nullable: true, checkFalsy: true })
    .custom(isObjectId),
  body("relatedIds").optional({ nullable: true }).isArray(),
  body("relatedIds.*").optional({ nullable: true }).custom(isObjectId),

  // ולידציית SMS בצד השרת: payload.phoneE164 כשערוץ sms
  body("payload.phoneE164")
    .if(body("channel").equals("sms"))
    .exists()
    .withMessage("payload.phoneE164 is required for sms channel")
    .bail()
    .custom((v) => e164.test(v))
    .withMessage("phoneE164 must be in E.164 format (+XXXXXXXX)"),
];

// יצירה
const createValidators = [...baseMessageRules];

// תגובה להודעה קיימת
const replyValidators = [param("id").custom(isObjectId), ...baseMessageRules];

module.exports = {
  createValidators,
  replyValidators,
};
