const express = require("express");
const router = express.Router();
const UserController = require( "../controllers/UserController");

router.post('/add', UserController.create);
//router.get('/get/:id', UserController.getUserById);
router.get('/get', UserController.getByEmail);
router.put('/update', UserController.update);
router.delete('/delete', UserController.delete);


module.exports = router;