const mongoose = require("mongoose");

/**
 * Router Model - Manages conversation routers/flows
 * Stores router configurations, trigger keywords, and flow metadata
 */
const routerSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    index: true
  },
  topic: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  trigger_keywords: {
    type: [String],
    default: []
  },
  // Reference to ConversationFlow if using existing flow model
  flow_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ConversationFlow",
    default: null
  },
  // Or embed flow configuration directly
  flow_config: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  specialization_mapping: {
    type: String, // Maps to User.majorSpecialization or secondSpecialization
    default: null
  },
  is_active: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for quick lookups
routerSchema.index({ topic: 1 });
routerSchema.index({ is_active: 1, priority: -1 });

module.exports = mongoose.model("Router", routerSchema);
