// 🛠️ שכבת השירות - כאן מתבצעת הלוגיקה העסקית

const taskController = require('../controllers/taskController');

// שירות ליצירת שיחה עם ולידציה
const createFlowService = async (data) => {
  const { creatorId, title, distressTypeCode } = data;
  if (!creatorId || !title || !distressTypeCode) {
    throw new Error('נא למלא את כל שדות החובה');
  }
  return taskController.createFlow(data);
};

// שירות ליצירת שלב עם ולידציה
const createStepService = async (data) => {
  const { flowId, actionType } = data;
  if (!flowId || !actionType) {
    throw new Error('שדות חובה חסרים');
  }
  return taskController.createStep(data);
};

module.exports = {
  createFlowService,
  createStepService,
};
