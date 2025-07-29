const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 👇 השימוש הנכון: models/gemini-pro
router.post('/ask', async (req, res) => {
  const { question } = req.body;

  try {
    const model = genAI.getGenerativeModel({ model: 'models/gemini-2.0-flash' });


    const result = await model.generateContent(question);
    const response = result.response;
    const text = response.text();

    res.json({ answer: text });
  } catch (err) {
    console.error('Gemini error:', err);
    res.status(500).json({
      error: 'Gemini API Error',
      details: err.message
    });
  }
});

module.exports = router;
