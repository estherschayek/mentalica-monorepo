const express = require('express');
const router = express.Router();
const guidanceTableController = require('../controllers/guidanceTableController');

// יצירת או קבלת טבלת כללים
router.post('/', guidanceTableController.getOrCreateGuidanceTable);

// הוספת כלל חדש לטבלה
router.post('/:tableId/rules', guidanceTableController.addRule);

// עדכון כלל קיים
router.put('/:tableId/rules/:ruleId', guidanceTableController.updateRule);

// ביטול כלל (soft delete)
router.delete('/:tableId/rules/:ruleId', guidanceTableController.cancelRule);

// קבלת כל הכללים הפעילים
router.get('/:tableId/rules', guidanceTableController.getActiveRules);

// קבלת אפשרויות לרשימות נפתחות
router.get('/dropdown-options', guidanceTableController.getDropdownOptions);

module.exports = router;