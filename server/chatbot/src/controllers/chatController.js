import * as chatService from '../services/chatService.js';

// התחלת שיחה חדשה
export const startChatController = async (req, res) => {
  try {
    const userId = req.user._id;
    const chat = await chatService.startChat(userId);
    res.status(201).json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// הוספת הודעה
export const addMessageController = async (req, res) => {
  try {
    const { chatId, text } = req.body;
    const sender = 'user';
    const result = await chatService.addMessage(chatId, sender, text);

    // כאן נוכל להוסיף קריאה ל-AI כדי לקבל תגובת בוט
    // const botReply = await callAI(text);
    // await chatService.addMessage(chatId, 'bot', botReply);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// סיום שיחה
export const endChatController = async (req, res) => {
  try {
    const { chatId } = req.body;
    const chat = await chatService.endChat(chatId);
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
