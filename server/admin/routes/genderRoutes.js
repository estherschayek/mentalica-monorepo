const express = require("express");
const router = express.Router();
const GenderService = require("../services/GenderService");

router.get("/", async (req, res, next) => {
  try {
    const genders = await GenderService.getAllGenders();
    res.json({ success: true, data: genders });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newGender = await GenderService.addGender(req.body);
    res.status(201).json({ success: true, data: newGender, message: 'מגדר נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;