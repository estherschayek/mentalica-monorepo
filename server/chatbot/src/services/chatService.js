import Chat from '../models/chatModel.js';
import User from '../models/userModel.js';
import { countWords } from '../utils/wordCounter.js';

// פונקציה ליצירת שיחה חדשה
export const startChat = async (userId) => {
  const chat = await Chat.create({ userId, messages: [] });
  return chat;
};

// פונקציה להוספת הודעה לשיחה
export const addMessage = async (chatId, sender, text) => {
  const chat = await Chat.findById(chatId);
  if (!chat) throw new Error('Chat not found');

  chat.messages.push({ sender, text });
  await chat.save();

  // ספירת מילים כולל
  const totalWords = countWords(chat.messages);
  return { chat, totalWords };
};

// פונקציה לסיום שיחה
export const endChat = async (chatId) => {
  const chat = await Chat.findById(chatId);
  if (!chat) throw new Error('Chat not found');

  chat.endedAt = new Date();
  await chat.save();
  return chat;
};
