const express = require("express");
const router = express.Router();
const OrganizationService = require("../services/OrganizationService");

router.get("/", async (req, res, next) => {
  try {
    const organizations = await OrganizationService.getAllOrganizations();
    res.json({ success: true, data: organizations });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const organization = await OrganizationService.getOrganizationById(req.params.id);
    res.json({ success: true, data: organization });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newOrganization = await OrganizationService.addOrganization(req.body);
    res.status(201).json({ success: true, data: newOrganization, message: 'ארגון נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await OrganizationService.updateOrganization(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'ארגון עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await OrganizationService.deleteOrganization(req.params.id);
    res.json({ success: true, message: "ארגון נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});

// ארגונים לא פעילים
router.get("/stats/inactive", async (req, res, next) => {
  try {
    const inactiveOrgs = await OrganizationService.getInactiveOrganizations();
    res.json({ success: true, data: inactiveOrgs });
  } catch (error) {
    next(error);
  }
});

module.exports = router;