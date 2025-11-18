const express = require('express');
const { savePromptInput, generatePromptById } = require('../controllers/promptController');

const router = express.Router();

router.post('/', savePromptInput);
router.get('/:id', generatePromptById);

module.exports = router;
