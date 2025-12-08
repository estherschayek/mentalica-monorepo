const express = require('express');
const router = express.Router();

const { 
    savePromptInput, 
    generatePromptById, 
    generateFullPromptFromData 
} = require('../controllers/promptController');

// ראוטים קיימים (שומרים על תאימות אחורה)
router.post('/', savePromptInput);       
router.get('/:id', generatePromptById);  
// הלקוח ישלח לכאן POST עם הנתונים, והשרת יחזיר את הפרומפט המלא עם הכללים
router.post('/generate-full', generateFullPromptFromData);

module.exports = router;