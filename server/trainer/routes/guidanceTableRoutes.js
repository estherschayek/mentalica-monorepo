const express = require('express');
const router = express.Router();
const guidanceTableController = require('../controllers/guidanceTableController');

// יצירת או קבלת טבלת כללים
router.post('/guidance-table', guidanceTableController.getOrCreateGuidanceTable);

// הוספת כלל חדש לטבלה
router.post('/guidance-table/:tableId/rules', guidanceTableController.addRule);

// עדכון כלל קיים
router.put('/guidance-table/:tableId/rules/:ruleId', guidanceTableController.updateRule);

// ביטול כלל (soft delete)
router.delete('/guidance-table/:tableId/rules/:ruleId', guidanceTableController.cancelRule);

// קבלת כל הכללים הפעילים
router.get('/guidance-table/:tableId/rules', guidanceTableController.getActiveRules);

// קבלת אפשרויות לרשימות נפתחות
router.get('/guidance-table/dropdown-options', guidanceTableController.getDropdownOptions);

module.exports = router;