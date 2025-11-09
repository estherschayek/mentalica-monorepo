// 🛣️ ניתוב Flow - מנתב בקשות HTTP לשירותים

const express = require('express');
const router = express.Router();
const flowController = require('../controllers/flowController'); // ✅ ודא שזה קיים בפועל
const authMiddleware = require('../../commonServer/middleware/authMiddleware');

// 🔍 חיפוש לפי topic / subTopic / audience
router.post('/search', flowController.searchFlows);

// 🔐 דוגמת נתיב מוגן
router.get('/protected', authMiddleware, (req, res) => {
  res.send(`Hello user ${req.user}`);
});

// 📦 יצירת Flow חדש עם מבנה היברידי
router.post('/', authMiddleware, flowController.createFlow);

// 🧠 שליפת השיחות של המשתמש הנוכחי (חייב להיות לפני /:id)
router.get('/user', authMiddleware, flowController.getFlowsByUser);

// 🧠 שליפת כל השיחות של משתמש מסוים 
router.get('/user/:userId', flowController.getFlowsByUser);

// 🔍 שליפת Flow לפי ID של שיחה
router.get('/:id', flowController.getFlowById);

// ✏️ עדכון Flow (PUT מלא)
router.put('/:id', flowController.updateFlow);

// ✏️ עדכון חלקי (PATCH)
router.patch('/:id', flowController.updateFlow); 

// 🗑️ מחיקת Flow לפי ID
router.delete('/:id', flowController.deleteFlow);

// 📄 שליפת כל ה־Flows עם פגינציה
router.get('/', flowController.getAllFlows);

// 🔍 חיפוש שיחות עם סינון מתקדם
router.post('/search', flowController.searchFlows);

// 🧪 בדיקת ולידציה של מבנה ה-Flow
router.post('/validate', flowController.validate);

module.exports = router;