const express = require("express");
const router = express.Router();
const TopicService = require("../services/TopicService");

router.get("/", async (req, res, next) => {
  try {
    const topics = await TopicService.getAllTopics();
    res.json({ success: true, data: topics });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newTopic = await TopicService.addTopic(req.body);
    res.status(201).json({ success: true, data: newTopic, message: 'נושא נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updatedTopic = await TopicService.updateTopic(req.params.id, req.body);
    res.json({ success: true, data: updatedTopic, message: 'נושא עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deletedTopic = await TopicService.deleteTopic(req.params.id);
    res.json({ success: true, data: deletedTopic, message: 'נושא נמחק בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

