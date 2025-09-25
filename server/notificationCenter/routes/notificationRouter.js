const express = require("express");
const router = express.Router();
const {
  getMessageStatusDev,
  createMessageDev,
  createNotification,
  demoStatus,
  health,
  helpRouter,
} = require("../controllers/notificationController");

router.post("/notifications", createNotification);
router.post("/dev/create-message", createMessageDev);
router.post("/_demo/status", demoStatus);
router.get("/health", health);
router.get("/dev/status/:id", getMessageStatusDev);
router.get("/meta/enums", helpRouter);

module.exports = router;
