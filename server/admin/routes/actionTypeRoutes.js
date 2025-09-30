const express = require("express");
const router = express.Router();
const ActionTypeService = require("../services/ActionTypeService");

router.get("/", async (req, res, next) => {
  try {
    const actionTypes = await ActionTypeService.getAllActionTypes();
    res.json({ success: true, data: actionTypes });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newActionType = await ActionTypeService.addActionType(req.body);
    res.status(201).json({ success: true, data: newActionType, message: 'סוג פעולה נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await ActionTypeService.updateActionType(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'סוג פעולה עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await ActionTypeService.deleteActionType(req.params.id);
    res.json({ success: true, message: "סוג פעולה נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;