const { body, param, validationResult } = require("express-validator");

/**
 * Input validation middleware
 * Validates and sanitizes user input to prevent injection attacks
 */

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

/**
 * Send OTP validation
 */
const validateSendOTP = [
  body("email")
    .notEmpty()
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email is required"),
  handleValidationErrors,
];

/**
 * Verify OTP validation
 */
const validateVerifyOTP = [
  body("email")
    .notEmpty()
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email is required"),
  body("code")
    .notEmpty()
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage("Valid 6-digit code is required"),
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters"),
  body("gender")
    .optional()
    .isIn(["זכר", "נקבה", "אחר"])
    .withMessage("Invalid gender value"),
  body("birthYear")
    .optional()
    .isInt({ min: 1920, max: new Date().getFullYear() })
    .withMessage("Invalid birth year"),
  handleValidationErrors,
];

/**
 * Identify user validation
 */
const validateIdentifyUser = [
  body("email")
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage("Invalid email format"),
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters"),
  body("gender")
    .optional()
    .isIn(["זכר", "נקבה", "אחר"])
    .withMessage("Invalid gender value"),
  body("birthYear")
    .optional()
    .isInt({ min: 1920, max: new Date().getFullYear() })
    .withMessage("Invalid birth year"),
  body("ipAddress")
    .optional()
    .isIP()
    .withMessage("Invalid IP address"),
  handleValidationErrors,
];

/**
 * Start conversation validation
 */
const validateStartConversation = [
  body("userId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid user ID"),
  body("topic")
    .notEmpty()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Topic is required"),
  body("ipAddress")
    .optional()
    .isIP()
    .withMessage("Invalid IP address"),
  handleValidationErrors,
];

/**
 * Send message validation
 */
const validateSendMessage = [
  body("chatId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid chat ID"),
  body("message")
    .notEmpty()
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage("Message must be between 1 and 5000 characters"),
  body("actionType")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Action type too long"),
  body("wordCount")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Invalid word count"),
  handleValidationErrors,
];

/**
 * End conversation validation
 */
const validateEndConversation = [
  body("chatId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid chat ID"),
  handleValidationErrors,
];

/**
 * Select topic validation
 */
const validateSelectTopic = [
  body("userId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid user ID"),
  body("topic")
    .notEmpty()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Topic is required"),
  handleValidationErrors,
];

/**
 * Request therapist validation
 */
const validateRequestTherapist = [
  body("chatId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid chat ID"),
  body("userId")
    .notEmpty()
    .isMongoId()
    .withMessage("Invalid user ID"),
  handleValidationErrors,
];

/**
 * AI response validation
 */
const validateAIResponse = [
  body("message")
    .notEmpty()
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage("Message must be between 1 and 5000 characters"),
  body("context")
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage("Context too long"),
  handleValidationErrors,
];

/**
 * User ID param validation
 */
const validateUserIdParam = [
  param("userId")
    .isMongoId()
    .withMessage("Invalid user ID"),
  handleValidationErrors,
];

module.exports = {
  validateSendOTP,
  validateVerifyOTP,
  validateIdentifyUser,
  validateStartConversation,
  validateSendMessage,
  validateEndConversation,
  validateSelectTopic,
  validateRequestTherapist,
  validateAIResponse,
  validateUserIdParam,
};
