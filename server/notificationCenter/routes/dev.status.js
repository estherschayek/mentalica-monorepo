// server/notificationCenter/routes/dev.status.js
const express = require("express");
const router = express.Router();
const { Message } = require("../src/models/message");

router.get("/dev/status/:id", async (req, res) => {
  try {
    const doc = await Message.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({
      ok: true,
      id: doc._id,
      status: doc.status,
      channel: doc.channel,
      module: doc.module,
      type: doc.type,
      createdAt: doc.createdAt,
      deliveredAt: doc.deliveredAt || null,
      readAt: doc.readAt || null,
    });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});
module.exports = router;
