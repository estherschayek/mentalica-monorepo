// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthControler');

// שלח קוד למייל
router.post('/send-login', AuthController.sendLogin);

// אימות קוד
router.post('/verify-code', AuthController.verifyCode);

module.exports = router;