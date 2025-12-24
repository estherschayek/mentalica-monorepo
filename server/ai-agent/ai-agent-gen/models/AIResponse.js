import mongoose from 'mongoose';

const aiResponseSchema = new mongoose.Schema({
  promptId: { type: mongoose.Schema.Types.ObjectId, ref: 'PromptInput', required: true },
  advisoryStatement: { type: String },
  investigativeQuestion: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('AIResponse', aiResponseSchema);
