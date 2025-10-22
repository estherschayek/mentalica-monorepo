const express = require("express");
const router = express.Router();
const UserController = require( "../controllers/UserController");
router.get("/", async (req, res, next) => {
  try {
    const users = await UserController.getAllUsers();
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await UserService.getUserById(req.params.id);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});
router.get("/:email", async (req, res, next) => {
  try {
    const user = await UserService.getUserByEmail(req.params.email);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const newUser = await UserService.addUser(req.body);
    res.status(201).json({ success: true, data: newUser, message: 'משתמש נוצר בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const updated = await UserService.updateUser(req.params.id, req.body);
    res.json({ success: true, data: updated, message: 'משתמש עודכן בהצלחה' });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await UserService.deleteUser(req.params.id);
    res.json({ success: true, message: "משתמש נמחק בהצלחה" });
  } catch (error) {
    next(error);
  }
});


module.exports = router;