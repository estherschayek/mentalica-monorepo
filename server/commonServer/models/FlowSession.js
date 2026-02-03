// models/FlowSession.js
const { mongoose } = require("../db");

const CursorSchema = new mongoose.Schema({
  scope: { type: String, enum: ["main", "branch"], required: true },
  // main: index בתוך flow.actions
  mainIndex: { type: Number, default: 0 },

  // branch: מצביע לאיזה parent action נכנסנו + איזה optionKey + index בתוך המערך
  parentActionId: { type: String, default: null },
  branchKey: { type: String, default: null }, // למשל optionId
  branchIndex: { type: Number, default: 0 },
}, { _id: false });

const FlowSessionSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true, index: true },
  flowId: { type: mongoose.Schema.Types.ObjectId, ref: "ConversationFlow", required: true, index: true },

  cursor: { type: CursorSchema, required: true, default: { scope: "main", mainIndex: 0 } },

  // stack לנסטינג (branch בתוך branch)
  stack: { type: [CursorSchema], default: [] },

  // משתנים לשימוש בתבניות: {{name}}, {{gender}}, {{lang}}...
  vars: { type: mongoose.Schema.Types.Mixed, default: {} },

  status: { type: String, enum: ["active", "ended"], default: "active" },
}, { timestamps: true });

module.exports = mongoose.model("FlowSession", FlowSessionSchema);
