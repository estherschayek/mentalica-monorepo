const express = require('express');
const router = express.Router();
const { createStepService } = require('../services/taskService');

router.post('/', async (req, res) => {
    try {
        const newStep = await createStepService(req.body);
        res.status(201).json(newStep);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
const auth = require('../../commonServer/middleware/authMiddleware');
router.get('/protected', auth, (req, res) => {
  res.send(`Hello user ${req.user}`);
});


module.exports = router;
