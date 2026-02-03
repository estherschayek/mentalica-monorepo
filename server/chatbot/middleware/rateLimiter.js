const rateLimit = require("express-rate-limit");

/**
 * Rate limiting middleware configuration
 * Development-friendly + secure production setup
 */

const isDev = process.env.NODE_ENV !== "production";

// =======================
// General rate limiter
// =======================
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 1000 : 100,  // ⬅️ פתוח בפיתוח, מוגבל בפרודקשן
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// =======================
// Auth / OTP limiter
// =======================
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 100 : 10,    // ⬅️ זה הפתרון ל-429 שלך
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// =======================
// Message limiter
// =======================
const messageLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: isDev ? 200 : 20,
  message: {
    success: false,
    message: "Too many messages sent, please slow down.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// =======================
// AI limiter (expensive)
// =======================
const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: isDev ? 50 : 5,
  message: {
    success: false,
    message: "Too many AI requests, please wait a moment.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  generalLimiter,
  authLimiter,
  messageLimiter,
  aiLimiter,
};
