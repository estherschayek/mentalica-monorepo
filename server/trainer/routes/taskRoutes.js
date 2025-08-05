// 🌐 שכבת הנתבים - קבלת בקשות מהקליינט והעברה לשירותים המתאימים

const express = require('express');
const router = express.Router();
const {
  createFlowService,
  createStepService,
} = require('../services/taskService');

// יצירת שיחה
router.post('/flows', async (req, res) => {
  try {
    const flow = await createFlowService(req.body);
    res.status(201).json(flow);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// יצירת שלב
router.post('/steps', async (req, res) => {
  try {
    const step = await createStepService(req.body);
    res.status(201).json(step);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
const auth = require('../../commonServer/middleware/authMiddleware');
router.get('/protected', auth, (req, res) => {
  res.send(`Hello user ${req.user}`);
});


module.exports = router;
