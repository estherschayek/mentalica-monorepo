// Authentication routes for registration, login, and user existence check
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../../commonServer/middleware/authMiddleware");
const upload = require("../../commonServer/middleware/uploadMiddleware");


// Check if user exists
router.post("/check-user", authController.checkUserExists);
// Register new user (accepts BASE64 image in JSON body)
router.post("/register", authController.register);
// Login therapist
router.post("/login-therapist", authController.loginTherapist);
// Logout user
router.post("/logout", authController.logout);
// Get current user (requires authentication)
router.get("/me", authMiddleware, authController.getCurrentUser);
// Update user profile (requires authentication, accepts BASE64 image in JSON body)
router.put("/profile", authMiddleware, authController.updateProfile);

module.exports = router;
