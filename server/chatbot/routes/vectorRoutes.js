const express = require("express");
const router = express.Router();
const vectorController = require("../controllers/vectorController");

// Batch re-vectorize old chats
router.post("/reindex", vectorController.reindexVectors);

// Find similar chats/patients
router.post("/similar", vectorController.findSimilar);

// Aggregate stats for dashboard
router.get("/stats", vectorController.vectorStats);

module.exports = router;

