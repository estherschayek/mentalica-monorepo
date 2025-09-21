const express = require("express");
const router = express.Router();
const CancelReasonService = require("../services/CancelReasonService");

router.get("/", async (req, res, next) => {
  try {
    const reasons = await CancelReasonService.getAllReasons();
    res.json({ success: true, data: reasons });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newReason = await CancelReasonService.addReason(req.body);
    res.status(201).json({ success: true, data: newReason, message: 'סיבת ביטול נוצרה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;