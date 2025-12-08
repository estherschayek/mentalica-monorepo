const mongoose = require('mongoose');

const promptInputSchema = new mongoose.Schema({
  gender: { type: String, default: '' },
  age: { type: Number, default: 0 },
  birthYear: { type: Number, default: 0 },
  distressField: { type: String, default: '' },
  distressDescription: { type: String, default: '' },
  previousConversationContext: { type: String, default: '' },
  openQuestion: { type: String, default: '' },
  userAnswer: { type: String, default: '' },
  
  flowRouteName: { type: String },
  emotionPattern: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PromptInput', promptInputSchema);