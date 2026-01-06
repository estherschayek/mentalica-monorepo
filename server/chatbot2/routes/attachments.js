// server/chatbot2/routes/attachments.js
const express = require("express");
const router = express.Router();
const { upload } = require("../middleware/upload");
const attachmentController = require("../controllers/attachmentController");

router.post("/upload", upload.single("file"), attachmentController.uploadAttachment);

module.exports = router;

