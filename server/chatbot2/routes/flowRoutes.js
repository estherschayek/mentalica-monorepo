const express = require("express");
const router = express.Router();
const flowController = require("../controllers/flowController");

// POST /api/flow/match
// Find flows matching topic, subtopic, age (from birthYear), and gender
router.post("/match", flowController.getFlowByTopicAgeGender);

module.exports = router;

