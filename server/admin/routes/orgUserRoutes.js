const express = require("express");
const router = express.Router();
const OrgUserService = require("../services/OrgUserService");

router.get("/", async (req, res, next) => {
  try {
    const users = await OrgUserService.getAllUsers();
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await OrgUserService.getUserById(req.params.id);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const newUser = await OrgUserService.addUser(req.body);
    res.status(201).json({ success: true, data: newUser, message: 'משתמש נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await OrgUserService.updateUser(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'משתמש עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await OrgUserService.deleteUser(req.params.id);
    res.json({ success: true, message: "משתמש נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});

// לפי ארגון
router.get("/organization/:orgCode", async (req, res, next) => {
  try {
    const users = await OrgUserService.getUsersByOrganization(req.params.orgCode);
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

module.exports = router;