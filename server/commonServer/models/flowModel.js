// Flow model that supports the hybrid structure with nested branches

const mongoose = require('mongoose');

const ActionTypes = [
  'choice', 'openQuestion', 'message', 'chatgpt', 
  'uploadImage', 'uploadFile', 'link', 
  'linkToExistingConversation', 'linkToNewConversation', 
  'endConversation'
];

// Schema for action content (flexible structure based on action type)
const ActionContentSchema = new mongoose.Schema({}, { strict: false });

// Schema for nested branch actions within choice options
const BranchActionSchema = new mongoose.Schema({
  id: { 
    type: String,
    match: /^[a-zA-Z0-9_-]+$/, // רק תווים מסוימים מותרים
    minlength: 3,
    maxlength: 50 , 
    required: true }, // Unique identifier for the branch action
  type: { 
    type: String, 
    required: true,
    enum: ActionTypes
  },
  content: { type: ActionContentSchema, required: true } // Action-specific data
}, { _id: false });

// Schema for individual action within a flow (main flow level)
const ActionSchema = new mongoose.Schema({
  id: { type: String, required: true }, // Unique identifier from client
  type: { 
    type: String, 
    required: true,
    enum: ActionTypes
  },
  content: { type: ActionContentSchema, required: true }, // Action-specific data
  
  // Hybrid structure: branches for choice actions
  branches: {
    type: Map,
    of: [BranchActionSchema],
    default: undefined // Only exists for choice actions
  },
  
  // Legacy support for old structure (for backward compatibility)
  parentId: { type: String, default: null },
  nextActionId: { type: String, default: null },
  position: { type: Number, default: 0 }
}, { _id: false });

// Schema for flow metadata
const MetadataSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // User who created this flow
  specialty: { type: String, default: null }, // Medical specialty or domain
  subSpecialty: { type: String, default: null }, // Sub-specialty classification
  createdAt: { type: Date, default: () => new Date() } // Creation timestamp
}, { _id: false });

// Auxiliary schema for flow routing table
const FlowRoutingSchema = new mongoose.Schema({
  patientStatement: { type: String, required: true }, // What the patient says
  therapistResponse: { type: String, required: true }, // Therapist's response
  nextFlowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Flow', default: null } // Reference to the next flow (if any)
}, { _id: false }); // Disable _id for subdocuments


// Main Flow Schema matching the hybrid client structure
const FlowSchema = new mongoose.Schema({
  id: { type: String, required: true }, // Unique flow identifier from client
  name: { type: String, required: true }, // Human-readable flow name
  description: { type: String, required: true }, // Flow description
  currentStep: { type: String, default: "" }, // Current step identifier (legacy)
  audience: { type: String, required: true }, // Target audience
  topic: { type: String, required: true }, // Main topic
  subTopic: { type: String, required: true }, // Sub-topic classification
  lastUpdated: { type: Date, default: Date.now }, // Last modification timestamp
  metadata: { type: MetadataSchema, required: true }, // Additional metadata
  actions: [ActionSchema], // Linear array of main flow actions
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // FK to User model
  routingTable: [FlowRoutingSchema] // Array of routing entries
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Indexes for better query performance
FlowSchema.index({ id: 1 }, { unique: true }); // Unique flow identifier
FlowSchema.index({ 'metadata.createdBy': 1 }); // Find flows by creator
FlowSchema.index({ topic: 1, subTopic: 1 }); // Find flows by topic
FlowSchema.index({ lastUpdated: -1 }); // Sort by last updated

// Virtual property to get the total number of actions in the flow
FlowSchema.virtual('actionCount').get(function() {
  return this.actions.length;
});

module.exports = mongoose.model('ConversationFlow', FlowSchema); 