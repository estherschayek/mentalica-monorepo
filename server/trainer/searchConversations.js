const express = require('express');
const router = express.Router();
const Conversation = require('../commonServer/models/Conversation');

router.post('/search', async (req, res) => {
  try {
    const { topic, subtopic, gender, ageRange } = req.body;

    const query = {};
    if (topic) query.topic = topic;
    if (subtopic) query.subtopic = subtopic;
    if (gender) query.gender = gender;
    if (ageRange) query.ageRange = ageRange;

    const conversations = await Conversation.find(query);
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ error: 'שגיאה בשרת', details: err.message });
  }
});

module.exports = router;
