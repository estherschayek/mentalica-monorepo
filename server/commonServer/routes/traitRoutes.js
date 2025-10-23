const express = require("express");
const router = express.Router();
const TraitService = require("../services/TraitService");

router.get("/", async (req, res, next) => {
  try {
    const traits = await TraitService.getAllTraits();
    res.json({ success: true, data: traits });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const trait = await TraitService.getTraitById(req.params.id);
    res.json({ success: true, data: trait });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newTrait = await TraitService.addTrait(req.body);
    res.status(201).json({ success: true, data: newTrait, message: 'תכונה נוצרה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await TraitService.updateTrait(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'תכונה עודכנה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await TraitService.deleteTrait(req.params.id);
    res.json({ success: true, message: "תכונה נמחקה בהצלחה" });
  } catch (error) {
    next(error);
  }
});


module.exports = router;