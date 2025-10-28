const express = require('express');
const router = express.Router();
const Conversation = require('../commonServer/models/Conversation');

// POST /search
// Accepts different field names from the frontend and maps them to the model fields.
// Supported request body fields (either/or):
// - searchTerm (free text)
// - topic or mainTopic
// - subtopic or subTopic
// - gender
// - ageRange or age
// - page, limit (pagination)
router.post('/search', async (req, res) => {
  try {
    const {
      searchTerm,
      topic,
      mainTopic,
      subtopic,
      subTopic,
      gender,
      ageRange,
      age,
      page = 1,
      limit = 20
    } = req.body || {};

    // Normalize field names coming from different clients
    const resolvedTopic = topic || mainTopic;
    const resolvedSubtopic = subtopic || subTopic;
    const resolvedAgeRange = ageRange || age;

    const query = {};
    if (resolvedTopic) query.topic = resolvedTopic;
    if (resolvedSubtopic) query.subtopic = resolvedSubtopic;
    if (gender) query.gender = gender;
    if (resolvedAgeRange) query.ageRange = resolvedAgeRange;

    // If there's a free-text search term, search a few fields (content/topic/subtopic).
    if (searchTerm && String(searchTerm).trim() !== '') {
      const regex = new RegExp(String(searchTerm).trim(), 'i');
      query.$or = [
        { content: regex },
        { topic: regex },
        { subtopic: regex }
      ];
    }

    const skip = Math.max(0, (Number(page) - 1)) * Number(limit);
    const conversations = await Conversation.find(query).skip(skip).limit(Number(limit));

    res.json({ data: conversations, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ error: 'שגיאה בשרת', details: err.message });
  }
});

module.exports = router;
