const mongoose = require('mongoose');

const promptInputSchema = new mongoose.Schema({
  gender: { type: String, required: true },
  birthYear: { type: Number, required: true },
  age: { type: Number, required: true },
  distressField: { type: String, required: true },
  distressDescription: { type: String, required: true },
  previousConversationContext: { type: String },
  openQuestion: { type: String, required: true },
  userAnswer: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PromptInput', promptInputSchema);
