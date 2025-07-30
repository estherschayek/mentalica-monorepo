const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
  topic: { type: String, required: true },       // נושא ראשי
  subtopic: { type: String },                    // תת־נושא
  gender: { type: String, enum: ['זכר', 'נקבה'] },
  ageRange: { type: String },                    // לדוגמה: "15-18"
  content: { type: String, required: true },     // תוכן השיחה
  participants: [{ name: String }],              // משתתפים (אם רלוונטי)
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Conversation', ConversationSchema);
