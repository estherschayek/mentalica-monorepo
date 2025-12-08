const mongoose = require('mongoose');

// סכמה פנימית עבור חוק בודד (מה שנמצא בתוך מערך ה-rules)
const ruleSchema = new mongoose.Schema({
  ruleId: { type: String },
  emotionPattern: { type: String, required: true }, 
  keyWords: [String], 
  agentType: { type: String }, 
  agentResponse: { type: String }, 
  isActive: { type: Boolean, default: true }
});

// הסכמה הראשית של המסמך (FlowRoute)
const agentFlowSchema = new mongoose.Schema({
  therapistId: String,
  flowRouteId: String,
  therapistName: String, 
  therapistCode: String,
  flowRouteName: { type: String, required: true, index: true },
  flowRouteCode: String,
  isActive: { type: Boolean, default: true },
  rules: [ruleSchema] 
}, { timestamps: true }); 

module.exports = mongoose.model('AgentFlow', agentFlowSchema, 'guidancetables');