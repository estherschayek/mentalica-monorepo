const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/notificationController");

//Health
router.get("/health", ctrl.health);

// Enums + Templates meta
router.get("/meta/enums", ctrl.getEnums);
router.get("/meta/templates", ctrl.listTemplates);
router.post("/meta/templates/render", ctrl.renderTemplate);

// Create
router.post("/notifications", ctrl.createNotification);

// Status (רשמי) + Fallback DEV
router.get("/notifications/:id/status", ctrl.getMessageStatus);
router.get("/dev/status/:id", ctrl.getMessageStatusDev);

// Actions
router.patch("/notifications/:id/cancel", ctrl.cancelMessage);
router.patch("/notifications/:id/archive", ctrl.archiveMessage);
router.post("/notifications/:id/resend", ctrl.resendMessage);

//////////////////////////////
router.post("/dev/create-message", ctrl.createMessageDev);
router.post("/_demo/status", ctrl.demoStatus);
/////////////////////////////

module.exports = router;
