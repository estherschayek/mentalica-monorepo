const express = require("express");
const router = express.Router();
const ConsultingMethodService = require("../services/ConsultingMethodService");

router.get("/", async (req, res, next) => {
  try {
    const methods = await ConsultingMethodService.getAllConsultingMethod();
    res.json({ success: true, data: methods });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const method = await ConsultingMethodService.getConsultingMethodById(req.params.id);
    res.json({ success: true, data: method });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newMethod = await ConsultingMethodService.addConsultingMethod(req.body);
    res.status(201).json({ success: true, data: newMethod, message: 'שיטת יעוץ נוצרה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await ConsultingMethodService.updateConsultingMethod(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'שיטת יעוץ עודכנה בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await ConsultingMethodService.deleteConsultingMethod(req.params.id);
    res.json({ success: true, message: "שיטת יעוץ נמחקה בהצלחה" });
  } catch (error) {
    next(error);
  }
});


module.exports = router;