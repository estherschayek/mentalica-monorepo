const { body, param, validationResult } = require("express-validator");

/**
 * Validation error handler
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: errors.array(),
    });
  }
  next();
};

// =====================
// Auth validations
// =====================

// Identify UUID: uuid OPTIONAL (כי אם אין UUID - זה משתמש חדש)
const validateIdentifyUUID = [
  body("uuid")
    .optional({ nullable: true })
    .isString()
    .isLength({ min: 6, max: 64 })
    .withMessage("uuid must be a string (6-64 chars)"),
  handleValidationErrors,
];

const validateGenerateUUID = [
  body("ipAddress").optional().isIP().withMessage("Invalid IP address"),
  body("organizationId").optional().isMongoId().withMessage("Invalid organizationId"),
  handleValidationErrors,
];

const validateSendUUID = [
  body("uuid").notEmpty().isString().withMessage("uuid is required"),
  body("email").notEmpty().isEmail().normalizeEmail().withMessage("Valid email is required"),
  handleValidationErrors,
];

const validateCompleteProfile = [
  body("uuid").notEmpty().isString().withMessage("uuid is required"),
  body("nickname").optional().trim().isLength({ max: 50 }).withMessage("nickname too long"),
  body("fullName").optional().trim().isLength({ max: 100 }).withMessage("fullName too long"),
  body("gender").optional().isIn(["זכר", "נקבה", "אחר"]).withMessage("Invalid gender value"),
  body("birthYear")
    .optional()
    .isInt({ min: 1920, max: new Date().getFullYear() })
    .withMessage("Invalid birth year"),
  body("language").optional().isString().isLength({ min: 2, max: 20 }).withMessage("Invalid language"),
  body("languages").optional().isArray().withMessage("languages must be array"),
  body("email").optional().isEmail().normalizeEmail().withMessage("Invalid email format"),
  handleValidationErrors,
];

const validateGetProfile = [
  body("uuid").notEmpty().isString().withMessage("uuid is required"),
  handleValidationErrors,
];

// =====================
// Chat validations (כמו שהיה אצלך)
// =====================

const validateStartConversation = [
  body("userId").notEmpty().isMongoId().withMessage("Invalid user ID"),
  body("topic").notEmpty().trim().isLength({ min: 2, max: 100 }).withMessage("Topic is required"),
  body("ipAddress").optional().isIP().withMessage("Invalid IP address"),
  handleValidationErrors,
];

const validateSendMessage = [
  body("chatId").notEmpty().isMongoId().withMessage("Invalid chat ID"),
  body("message").notEmpty().trim().isLength({ min: 1, max: 5000 }).withMessage("Message must be between 1 and 5000 characters"),
  handleValidationErrors,
];

const validateAIResponse = [
  body("message").notEmpty().trim().isLength({ min: 1, max: 5000 }).withMessage("message is required"),
  body("context").optional().trim().isLength({ max: 10000 }).withMessage("Context too long"),
  handleValidationErrors,
];

const validateUserIdParam = [
  param("userId").isMongoId().withMessage("Invalid user ID"),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateIdentifyUUID,
  validateGenerateUUID,
  validateSendUUID,
  validateCompleteProfile,
  validateGetProfile,
  validateStartConversation,
  validateSendMessage,
  validateAIResponse,
  validateUserIdParam,
};
