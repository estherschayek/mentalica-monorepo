// 📦 מייבא את שכבת השירות שמכילה את הלוגיקה העסקית
const flowService = require('../services/flowService');

/**
 * 🔍 חיפוש שיחות לפי סינון
 */
const searchFlows = async (req, res) => {
  try {
    const filters = req.body; // topic, subTopic, audience, etc.
    const result = await flowService.searchFlowsByFilter(filters);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('❌ שגיאה בחיפוש שיחות:', error.message);
    res.status(500).json({ success: false, error: 'שגיאה בשרת', details: error.message });
  }
};

/**
 * ➕ יצירת שיחה חדשה
 */
const createFlow = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({ success: false, error: "משתמש לא מאומת" });
    }
    // Extract user ID from req.user (populated by authentication middleware)
    const userId = req.user._id;

    // Add createdBy to the flow data
    const flowData = {
      ...req.body,
      createdBy: userId
    };
    const newFlow = await flowService.createFlowService(flowData);
    res.status(201).json({ success: true, message: 'Flow נשמר בהצלחה', data: newFlow });
  } catch (error) {
    console.error('❌ שגיאה ביצירת Flow:', error.message);
    res.status(400).json({ success: false, error: error.message });
  }
};
/**
 * 📄 שליפת שיחה לפי ID של השיחה
 */
const getFlowById = async (req, res) => {
  try {
    const flow = await flowService.getFlowService(req.params.id);
    res.status(200).json({ success: true, data: flow });
  } catch (error) {
    console.error('❌ שגיאה בשליפת Flow:', error.message);
    res.status(404).json({ success: false, error: error.message });
  }
};

/**
 * ✏️ עדכון שיחה קיימת (PUT)
 */
const updateFlow = async (req, res) => {
  try {
    const updated = await flowService.updateFlowService(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Flow עודכן בהצלחה', data: updated });
  } catch (error) {
    console.error('❌ שגיאה בעדכון Flow:', error.message);
    res.status(400).json({ success: false, error: error.message });
  }
};


/**
 * 🗑️ מחיקת נתב  שיחה
 */
const deleteFlow = async (req, res) => {
  try {
    const result = await flowService.deleteFlowService(req.params.id);
    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    console.error('❌ שגיאה במחיקת Flow:', error.message);
    res.status(404).json({ success: false, error: error.message });
  }
};

/**
 * 📄 שליפת כל השיחות עם פגינציה
 */
const getAllFlows = async (req, res) => {
  try {
    const result = await flowService.getAllFlowsService(req.query.page, req.query.limit);
    res.status(200).json({
      success: true,
      data: result.flows,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('❌ שגיאה בשליפת כל השיחות:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 🧠 שליפת כל  השיחות שיצר המשתמש
 */
const getFlowsByUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const result = await flowService.getAllUserFlows(userId);
    res.status(200).json({ success: true, message: result.message, data: result.flows });
  } catch (error) {
    console.error('❌ שגיאה בשליפת שיחות המשתמש:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
 }

// 🧪 ולידציה של מבנה ה-Flow
const validate = async (req, res) => {
  console.log('🔍 מתחיל ולידציה של מבנה ה-Flow...');
  try {
    const flowData = req.body;
    console.log('📥 נתוני Flow שהתקבלו לולידציה:', flowData);

    // Check required fields
    const requiredFields = ['name', 'description', 'audience', 'topic', 'subTopic'];
    const missing = requiredFields.filter(f => !flowData[f]);
    if (missing.length > 0) {
      return res.status(400).json({ success: false, error: `חסרים שדות חובה: ${missing.join(', ')}` });
    }

    // Temporary ID if missing
    if (!flowData.id) {
      flowData.id = `validation-temp-${Date.now()}`;
    }

    // Validate actions array
    if (!Array.isArray(flowData.actions)) {
      return res.status(400).json({ success: false, error: 'חסר מערך actions' });
    }

    // Call service validation
    flowService.validateHybridStructure(flowData.actions);
    console.log('✅ מבנה ה-Flow עבר את הוולידציה בהצלחה');

    // Compute stats
    const choiceActions = flowData.actions.filter(a => a.type === 'choice');
    console.log(`🔍 נמצאו ${choiceActions.length} פעולות בחירה במבנה ה-Flow`);
    const totalBranchActions = choiceActions.reduce((count, choice) => {
      if (choice.branches && typeof choice.branches === 'object') {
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
};
// const validate = async (req, res) => {

//     try {
//       const flowData = req.body;
  
//       if (!flowData.name || !flowData.description || !flowData.audience || !flowData.topic || !flowData.subTopic) {
//         return res.status(400).json({
//           success: false,
//           error: 'חסרים שדות חובה: name, description, audience, topic, subTopic'
//         });
//       }
  
//       if (!flowData.id) {
//         flowData.id = "validation-temp-" + Date.now();
//       }
  
//       if (!Array.isArray(flowData.actions)) {
//         return res.status(400).json({
//           success: false,
//           error: 'חסר מערך actions'
//         });
//       }
  
//       // flowService.validateActionsStructure(flowData.actions);
//       flowService.validateHybridStructure(flowData.actions);
  
//       const choiceActions = flowData.actions.filter(a => a.type === 'choice');
//       const totalBranchActions = choiceActions.reduce((count, choice) => {
//         if (choice.branches) {
//           return count + Object.values(choice.branches).reduce((branchCount, branch) => {
//             return branchCount + (Array.isArray(branch) ? branch.length : 0);
//           }, 0);
//         }
//         return count;
//       }, 0);
  
//       res.status(200).json({
//         success: true,
//         message: 'מבנה ה-Flow תקין',
//         details: {
//           totalActions: flowData.actions.length,
//           choiceActions: choiceActions.length,
//           totalBranchActions,
//           structureType: totalBranchActions > 0 ? 'hybrid' : 'linear'
//         }
//       });
//     } catch (error) {
//       console.error('❌ שגיאה בולידציה:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   }


module.exports = {
  searchFlows,
  createFlow,
  getFlowById,
  updateFlow,
  deleteFlow,
  getAllFlows,
  getFlowsByUser,
  validate
};
