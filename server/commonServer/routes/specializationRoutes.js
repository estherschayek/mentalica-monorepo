const express = require("express");
const router = express.Router();
const SpecializationService = require("../services/SpecializationService");

router.get("/", async (req, res, next) => {
  try {
    const specializations = await SpecializationService.getAllSpecializations();
    res.json({ success: true, data: specializations });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newSpecialization = await SpecializationService.addSpecialization(req.body);
    res.status(201).json({ success: true, data: newSpecialization, message: 'התמחות נוצרה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updatedSpecialization = await SpecializationService.updateSpecialization(req.params.id, req.body);
    res.json({ success: true, data: updatedSpecialization, message: 'התמחות עודכנה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deletedSpecialization = await SpecializationService.deleteSpecialization(req.params.id);
    res.json({ success: true, data: deletedSpecialization, message: 'התמחות נמחקה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

