// Flow model that supports the hybrid structure with nested branches

const {mongoose} = require("../db");

const ActionTypes = [
  'choice', 'openQuestion', 'message', 'chatgpt', 
  'uploadImage', 'uploadFile', 'link', 
  'linkToExistingConversation', 'linkToNewConversation', 
  'endConversation'
];
const ActionEnum = { type: String, enum: ActionTypes, required: true };


// Schema for action content (flexible structure based on action type)
// _id disabled to avoid Mongo adding nested ObjectIds on every content object
const ActionContentSchema = new mongoose.Schema({}, { strict: false, _id: false });

// Schema for nested branch actions within choice options


const BranchActionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type:ActionEnum,
  content: { type: ActionContentSchema, required: true },
  parentId: { type: String, default: null }, // Optional reference to parent action
}, { _id: false });

// ✅ הוספת branches כהפניה עצמית רק אחרי שהסכמה כבר קיימת
BranchActionSchema.add({
  branches: {
    type: Map,
    of: [BranchActionSchema],
    default: undefined,
  }
});

// Middleware to set parentId for branch actions before saving

BranchActionSchema.pre("save", function (next) {
  const setParent = (node, parentId) => {
    if (!node.parentId) {
      node.parentId = parentId;
    }
    if (node.branches) {
      for (const actions of node.branches.values()) {
        actions.forEach(child => setParent(child, node.id));
      }
    }
  };

  if (this.branches) {
    for (const actions of this.branches.values()) {
      actions.forEach(child => setParent(child, this.id));
    }
  }

  next();
});


// Schema for individual action within a flow (main flow level)
const ActionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: ActionEnum,
  content: { type: ActionContentSchema, required: true },
}, { _id: false });

ActionSchema.add({
  branches: {
    type: Map,
    of: [BranchActionSchema], // כאן זה תקין כי BranchActionSchema כבר בנוי
    default: undefined,
  }
});


// Main Flow Schema matching the hybrid client structure
const FlowSchema = new mongoose.Schema({
  id: { type: String, required: true }, // Unique flow identifier from client
  name: { type: String, required: true }, // Human-readable flow name
  description: { type: String, required: true }, // Flow description
  audience: { type: String, required: true }, // Target audience
  topic: { type: String, required: true }, // Main topic
  subTopic: { type: String, required: true }, // Sub-topic classification
  actions: [ActionSchema], // Linear array of main flow actions
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // FK to User model
  routingTable: [{ type: mongoose.Schema.Types.ObjectId, ref: 'GuidanceTable' }] // Array of references to FlowRouting
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Indexes for better query performance
FlowSchema.index({ id: 1 }, { unique: true }); // Unique flow identifier
FlowSchema.index({ topic: 1, subTopic: 1 }); // Find flows by topic
BranchActionSchema.index({ parentId: 1 });



// Virtual property to get the total number of actions in the flow
FlowSchema.virtual('actionCount').get(function() {
  return this.actions.length;
});

module.exports = mongoose.model('ConversationFlow', FlowSchema); 