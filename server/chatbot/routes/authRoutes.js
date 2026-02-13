// server/routes/auth.routes.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const {
    validateIdentifyUUID,
    validateGenerateUUID,
    validateSendUUID,
    validateCompleteProfile,
    validateGetProfile,
} = require("../middleware/validation");
  

router.post("/init", validateIdentifyUUID, authController.init);

router.post("/identify-uuid", validateIdentifyUUID, authController.identifyUUID);
router.post("/generate-uuid", validateGenerateUUID, authController.generateUUID);
router.post("/send-uuid", validateSendUUID, authController.sendUUIDByEmail);

router.post("/login-with-uuid", validateGetProfile, authController.loginWithUUID);

router.post("/complete-profile", validateCompleteProfile, authController.completeProfile);

// ן פרופיל – עדיין משתמש באותה ולידציה 
router.post("/update-profile", validateCompleteProfile, authController.updateProfile);

router.post("/get-profile", validateGetProfile, authController.getProfile);

router.post("/update-user-declaration", authController.updateUserDeclaration)

module.exports = router;
