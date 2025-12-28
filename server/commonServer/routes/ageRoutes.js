const express = require("express");
const router = express.Router();
const AgeService = require("../services/AgeService");

router.get("/", async (req, res, next) => {
  try {
    const ages = await AgeService.getAllAges();
    res.json({ success: true, data: ages });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newAge = await AgeService.addAge(req.body);
    res.status(201).json({ success: true, data: newAge, message: 'טווח גילאים נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updatedAge = await AgeService.updateAge(req.params.id, req.body);
    res.json({ success: true, data: updatedAge, message: 'טווח גילאים עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deletedAge = await AgeService.deleteAge(req.params.id);
    res.json({ success: true, data: deletedAge, message: 'טווח גילאים נמחק בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

