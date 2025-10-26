const express = require("express");
const router = express.Router();
const NeedService = require("../services/NeedService");

router.get("/", async (req, res, next) => {
  try {
    const needs = await NeedService.getAllNeeds();
    res.json({ success: true, data: needs });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const need = await NeedService.getNeedById(req.params.id);
    res.json({ success: true, data: need });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newNeed = await NeedService.addNeed(req.body);
    res.status(201).json({ success: true, data: newNeed, message: 'צורך נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await NeedService.updateNeed(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'צורך עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await NeedService.deleteNeed(req.params.id);
    res.json({ success: true, message: "צורך נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});


module.exports = router;