const express = require("express");
const router = express.Router();
const TherapistService = require("../services/TherapistService");

// כל המטפלים
router.get("/", async (req, res, next) => {
  try {
    const therapists = await TherapistService.getAllTherapists();
    res.json({ success: true, data: therapists });
  } catch (error) {
    next(error);
  }
});

// מטפל לפי ID
router.get("/:id", async (req, res, next) => {
  try {
    const therapist = await TherapistService.getTherapistById(req.params.id);
    res.json({ success: true, data: therapist });
  } catch (error) {
    next(error);
  }
});

// הוספת מטפל
router.post("/", async (req, res, next) => {
  try {
    const newTherapist = await TherapistService.addTherapist(req.body);
    res.status(201).json({ success: true, data: newTherapist, message: 'מטפל נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

// עדכון מטפל
router.put("/:id", async (req, res, next) => {
  try {
    const updated = await TherapistService.updateTherapist(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'מטפל עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

// מחיקת מטפל
router.delete("/:id", async (req, res, next) => {
  try {
    await TherapistService.deleteTherapist(req.params.id);
    res.json({ success: true, message: "מטפל נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});

// ספירת מטפלים (סטטיסטיקה)
router.get("/stats/count", async (req, res, next) => {
  try {
    const count = await TherapistService.countTherapists();
    res.json({ success: true, data: { count } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;