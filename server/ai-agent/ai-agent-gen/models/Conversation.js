import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: { type: String }, 
  content: { type: String, required: true },
    
  timestamp: { type: Date, default: Date.now },
  metadata: { 
    type: mongoose.Schema.Types.Mixed, 
    default: {} 
  }
}, { _id: false,
  strict: false
 });

const conversationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  
  messages: [messageSchema],
  
  summary: {
    mainTopic: String,
    currentIssue: {
        primaryProblem: String,
        severity: Number
    },
    collectedInfo: String,
    advice: String,
    emotionalState: String,
    actionItems: String
  },
  
  isActive: { type: Boolean, default: true },
  lastAccessedAt: { type: Date, default: Date.now }

}, { timestamps: true });

const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);

export default Conversation;