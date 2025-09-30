const express = require("express");
const router = express.Router();
const LanguageService = require("../services/LanguageService");

router.get("/", async (req, res, next) => {
  try {
    const languages = await LanguageService.getAllLanguages();
    res.json({ success: true, data: languages });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newLanguage = await LanguageService.addLanguage(req.body);
    res.status(201).json({ success: true, data: newLanguage, message: 'שפה נוצרה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;