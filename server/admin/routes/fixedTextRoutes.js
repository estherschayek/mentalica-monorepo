const express = require("express");
const router = express.Router();
const FixedTextService = require("../services/FixedTextService");

router.get("/:code", async (req, res, next) => {
  try {
    const text = await FixedTextService.getTextByCode(req.params.code);
    if (!text) {
      return res.status(404).json({ success: false, message: 'טקסט לא נמצא' });
    }
    res.json({ success: true, data: text });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newText = await FixedTextService.addText(req.body);
    res.status(201).json({ success: true, data: newText, message: 'טקסט נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await FixedTextService.updateText(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'טקסט עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;