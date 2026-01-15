const mongoose = require("mongoose");

/**
 * Chat Model - Stores complete conversation history
 * Links to User model and tracks router usage, timestamps, and full conversation content
 */
const chatSchema = new mongoose.Schema({
  user_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true,
    index: true 
  },
  start_time: { 
    type: Date, 
    default: Date.now,
    required: true 
  },
  end_time: { 
    type: Date,
    default: null 
  },
  chat_content: { 
    type: mongoose.Schema.Types.Mixed, // Stores full conversation as JSON
    required: true,
    default: [] 
  },
  router_used: { 
    type: String, 
    default: null 
  },
  topic: {
    type: String,
    default: null
  },
  total_words: {
    type: Number,
    default: 0
  },
  therapist_requested: {
    type: Boolean,
    default: false
  },
  matched_therapist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  ip_address: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ["active", "ended", "abandoned"],
    default: "active"
  },
  vectorized_at: {
    type: Date,
    default: null
  },
  vectorized_id: {
    type: String,
    default: null
  },
  vectorized_error: {
    type: String,
    default: null
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for quick lookups
chatSchema.index({ user_id: 1, start_time: -1 });
chatSchema.index({ ip_address: 1, start_time: -1 });
chatSchema.index({ status: 1 });

module.exports = mongoose.model("Chat", chatSchema);
