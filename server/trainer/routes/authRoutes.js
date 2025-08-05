// Authentication routes for registration, login, and user existence check
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../../commonServer/middleware/authMiddleware");

// Check if user exists
router.post("/check-user", authController.checkUserExists);
// Register new user
router.post("/register", authController.register);
// Login therapist
router.post("/login-therapist", authController.loginTherapist);
// Logout user
router.post("/logout", authController.logout);
// Get current user (requires authentication)
router.get("/me", authMiddleware, authController.getCurrentUser);

module.exports = router;
