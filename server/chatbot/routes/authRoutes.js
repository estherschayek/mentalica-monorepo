const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthControler');

router.post('/send-login', AuthController.sendLogin);

router.post('/verify-code', AuthController.verifyCode);

module.exports = router;