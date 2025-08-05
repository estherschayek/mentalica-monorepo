// 🛣️ ניתוב Flow - מנתב בקשות HTTP לשירותים

const express = require('express');
const router = express.Router();

const flowService = require('../services/flowService');
const flowController = require('../controllers/flowController'); // ✅ ודא שזה קיים בפועל

const auth = require('../../commonServer/middleware/authMiddleware');

// 🔍 חיפוש לפי topic / subTopic / audience
router.post('/search', flowController.searchFlows);

// 📦 יצירת Flow חדש עם מבנה היברידי
router.post('/', async (req, res) => {
  try {
    const newFlow = await flowService.createFlowService(req.body);
    res.status(201).json({
      success: true,
      message: 'Flow נשמר בהצלחה',
      data: newFlow
    });
  } catch (error) {
    console.error('❌ שגיאה ביצירת Flow:', error.message);
    res.status(400).json({
      success: false,
      error: error.name === 'ValidationError' ? 'שגיאת ולידציה' : error.message,
      details: error.message
    });
  }
});

// 🔍 שליפת Flow לפי ID
router.get('/:id', async (req, res) => {
  try {
    const flow = await flowService.getFlowService(req.params.id);
    res.status(200).json({ success: true, data: flow });
  } catch (error) {
    console.error('❌ שגיאה בשליפת Flow:', error.message);
    res.status(error.message === 'Flow לא נמצא' ? 404 : 400).json({
      success: false,
      error: error.message
    });
  }
});

// 🛠️ עדכון Flow (PUT מלא)
router.put('/:id', async (req, res) => {
  try {
    const updatedFlow = await flowService.updateFlowService(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Flow עודכן בהצלחה', data: updatedFlow });
  } catch (error) {
    console.error('❌ שגיאה בעדכון Flow:', error.message);
    res.status(error.message === 'Flow לא נמצא' ? 404 : 400).json({
      success: false,
      error: error.name === 'ValidationError' ? 'שגיאת ולידציה' : error.message,
      details: error.message
    });
  }
});

// ✏️ עדכון חלקי (PATCH)
router.patch('/:id', async (req, res) => {
  try {
    const updatedFlow = await flowService.updateFlowService(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Flow עודכן בהצלחה', data: updatedFlow });
  } catch (error) {
    console.error('❌ שגיאה בעדכון Flow:', error.message);
    res.status(error.message === 'Flow לא נמצא' ? 404 : 400).json({
      success: false,
      error: error.message
    });
  }
});

// 📄 שליפת כל ה־Flows עם פגינציה
router.get('/', async (req, res) => {
  try {
    const result = await flowService.getAllFlowsService(req.query.page, req.query.limit);
    res.status(200).json({
      success: true,
      data: result.flows,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('❌ שגיאה בשליפת Flows:', error.message);
    res.status(500).json({
      success: false,
      error: 'שגיאה פנימית בשרת',
      details: error.message
    });
  }
});

// 🗑️ מחיקת Flow לפי ID
router.delete('/:id', async (req, res) => {
  try {
    const result = await flowService.deleteFlowService(req.params.id);
    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    console.error('❌ שגיאה במחיקת Flow:', error.message);
    res.status(error.message === 'Flow לא נמצא' ? 404 : 400).json({
      success: false,
      error: error.message
    });
  }
});

// 🧪 בדיקת ולידציה של מבנה ה-Flow
router.post('/validate', async (req, res) => {
  try {
    const flowData = req.body;

    if (!flowData.name || !flowData.description || !flowData.audience || !flowData.topic || !flowData.subTopic) {
      return res.status(400).json({
        success: false,
        error: 'חסרים שדות חובה: name, description, audience, topic, subTopic'
      });
    }

    if (!flowData.id) {
      flowData.id = "validation-temp-" + Date.now();
    }

    if (!Array.isArray(flowData.actions)) {
      return res.status(400).json({
        success: false,
        error: 'חסר מערך actions'
      });
    }

    flowService.validateActionsStructure(flowData.actions);
    flowService.validateHybridStructure(flowData.actions);

    const choiceActions = flowData.actions.filter(a => a.type === 'choice');
    const totalBranchActions = choiceActions.reduce((count, choice) => {
      if (choice.branches) {
        return count + Object.values(choice.branches).reduce((branchCount, branch) => {
          return branchCount + (Array.isArray(branch) ? branch.length : 0);
        }, 0);
      }
      return count;
    }, 0);

    res.status(200).json({
      success: true,
      message: 'מבנה ה-Flow תקין',
      details: {
        totalActions: flowData.actions.length,
        choiceActions: choiceActions.length,
        totalBranchActions,
        structureType: totalBranchActions > 0 ? 'hybrid' : 'linear'
      }
    });
  } catch (error) {
    console.error('❌ שגיאה בולידציה:', error.message);
    res.status(400).json({ success: false, error: error.message });
  }
});

// 🔐 דוגמת נתיב מוגן
router.get('/protected', auth, (req, res) => {
  res.send(`Hello user ${req.user}`);
});
router.post('/', flowController.createFlow);
router.get('/:id', flowController.getFlowById);
router.put('/:id', flowController.updateFlow);
router.delete('/:id', flowController.deleteFlow);
router.get('/', flowController.getAllFlows);
router.post('/search', flowController.searchFlows);


module.exports = router;
