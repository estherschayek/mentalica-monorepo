// server/chatbot2/controllers/attachmentController.js
const Attachment = require("../../commonServer/models/Attachment");

exports.uploadAttachment = async (req, res) => {
  try {
    const { chatId, kind } = req.body; // "image" | "file"

    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });
    if (!chatId) return res.status(400).json({ success: false, message: "chatId is required" });
    if (!kind || !["image", "file"].includes(kind)) {
      return res.status(400).json({ success: false, message: 'kind must be "image" or "file"' });
    }

    const url = `/uploads/${req.file.filename}`;

    const doc = await Attachment.create({
      chatId,
      kind,
      url,
      mime: req.file.mimetype,
      size: req.file.size,
      originalName: req.file.originalname,
    });

    return res.json({ success: true, attachmentId: doc._id, url });
  } catch (err) {
    console.error("uploadAttachment ERROR:", err?.message, err?.stack);
    return res.status(500).json({ success: false, message: "Upload failed" });
  }
};
