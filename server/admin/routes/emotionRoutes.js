const express = require("express");
const router = express.Router();
const EmotionService = require("../services/EmotionService");

router.get("/", async (req, res, next) => {
  try {
    const emotions = await EmotionService.getAllEmotions();
    res.json({ success: true, data: emotions });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const emotion = await EmotionService.getEmotionById(req.params.id);
    res.json({ success: true, data: emotion });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newEmotion = await EmotionService.addEmotion(req.body);
    res.status(201).json({ success: true, data: newEmotion, message: 'רגש נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await EmotionService.updateEmotion(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'רגש עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await EmotionService.deleteEmotion(req.params.id);
    res.json({ success: true, message: "רגש נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});


module.exports = router;