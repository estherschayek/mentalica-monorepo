import mongoose from 'mongoose'; // 1. שינוי ל-import

// סכמה פנימית עבור חוק בודד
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

// 2. יצירת המודל (שמירה על שם הקולקציה המקורי 'guidancetables')
const AgentFlow = mongoose.model('AgentFlow', agentFlowSchema, 'guidancetables');

// 3. ייצוא בשיטה החדשה
export default AgentFlow;