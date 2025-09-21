const express = require("express");
const router = express.Router();
const StatsService = require("../services/StatsService");

// כל הסטטיסטיקות
router.get("/", async (req, res, next) => {
  try {
    const stats = await StatsService.getStats();
    if (!stats) {
      return res.status(404).json({ success: false, message: 'סטטיסטיקות לא נמצאו' });
    }
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
});

// עדכון סטטיסטיקות
router.put("/:id", async (req, res, next) => {
  try {
    const updated = await StatsService.updateStats(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'סטטיסטיקות עודכנו בהצלחה' });
  } catch (error) {
    next(error);
  }
});

// ספציפיות ל־Admin Dashboard
router.get("/therapists", async (req, res, next) => {
  try {
    const therapistStats = await StatsService.getTherapistStats();
    res.json({ success: true, data: therapistStats });
  } catch (error) {
    next(error);
  }
});

router.get("/users", async (req, res, next) => {
  try {
    const userStats = await StatsService.getUserStats();
    res.json({ success: true, data: userStats });
  } catch (error) {
    next(error);
  }
});

router.get("/video-calls", async (req, res, next) => {
  try {
    const videoCallStats = await StatsService.getVideoCallStats();
    res.json({ success: true, data: videoCallStats });
  } catch (error) {
    next(error);
  }
});

module.exports = router;