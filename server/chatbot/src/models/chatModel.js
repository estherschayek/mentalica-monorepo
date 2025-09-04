// src/models/chatModel.js - עדכון עם שדות חדשים
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  sender: { 
    type: String, 
    enum: ['user', 'bot'], 
    required: true 
  },
  text: { 
    type: String, 
    required: true 
  },
  actionId: String,        // ID של הפעולה בנתב
  actionType: String,      // סוג הפעולה: openQuestion, choice, message וכו'
  selectedOption: String,  // אם המשתמש בחר אפשרות
  options: [{              // אפשרויות בחירה (אם רלוונטי)
    id: String,
    label: String
  }],
  mediaUrl: String,        // עבור תמונות/סרטונים
  fileUrl: String,         // עבור קבצים
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

const chatSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  flowId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  },
  currentActionIndex: { 
    type: Number, 
    default: 0 
  },
  currentStep: String,     // ID של השלב הנוכחי בנתב
  
  // סוג המצוקה לשיחה זו
  distressType: {
    type: String,
    enum: ['anxiety', 'depression', 'grief', 'stress', 'trauma', 'relationships', 'general', 'registration'],
    default: 'general'
  },
  
  messages: [messageSchema],
  
  startedAt: { 
    type: Date, 
    default: Date.now 
  },
  endedAt: Date,
  
  // סיבת סיום השיחה
  endReason: {
    type: String,
    enum: ['word_limit', 'flow_complete', 'manual', 'abandoned'],
    default: null
  },
  
  // האם נשלח מייל משוב
  feedbackEmailSent: { type: Boolean, default: false },
  feedbackEmailSentAt: Date
});

// אינדקסים לחיפוש מהיר
chatSchema.index({ userId: 1, startedAt: -1 });
chatSchema.index({ distressType: 1 });
chatSchema.index({ endedAt: 1 });

export default mongoose.model('Chat', chatSchema);