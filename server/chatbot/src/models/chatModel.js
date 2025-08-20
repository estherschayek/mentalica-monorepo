import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  messages: [
    {
      sender: String, // 'user' או 'bot'
      text: String,
      createdAt: { type: Date, default: Date.now },
    }
  ],
  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
});

export default mongoose.model('Chat', chatSchema);
