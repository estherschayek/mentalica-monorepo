// server/controllers/chatController.js
const Chat = require("../../commonServer/models/Chat");
const Router = require("../../commonServer/models/Router");
const aiService = require("../services/aiService");

// =========================
// Helpers
// =========================
function countWords(text) {
  if (!text || typeof text !== "string") return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function ensureArrayChatContent(chat) {
  if (!Array.isArray(chat.chat_content)) {
    chat.chat_content = [];
  }
}

function pushMessage(chat, type, content) {
  ensureArrayChatContent(chat);
  chat.chat_content.push({
    timestamp: new Date(),
    type,
    content: String(content),
  });
  chat.total_words = (chat.total_words || 0) + countWords(String(content));
}

/**
 * POST /api/chat/start
 * Body: { userId, topic, ipAddress? }
 */
exports.startConversation = async (req, res) => {
  try {
    const { userId, topic, ipAddress } = req.body;

    if (!userId || !topic) {
      return res.status(400).json({
        success: false,
        message: "userId and topic are required",
      });
    }

    const router = await Router.findOne({ topic, is_active: true }).sort({ priority: -1 });

    const chat = await Chat.create({
      user_id: userId,
      topic,
      router_used: router?.name || null,
      status: "active",
      chat_content: [], // חשוב: להשאיר מערך
      start_time: new Date(),
      ip_address: ipAddress || null,
      total_words: 0,
    });

    return res.json({ success: true, chat });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/chat/message
 * Body: { chatId, message }
 */
exports.handleMessage = async (req, res) => {
  try {
    const { chatId, message } = req.body;

    if (!chatId || !message) {
      return res.status(400).json({
        success: false,
        message: "chatId and message are required",
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, message: "Chat not found" });
    }

    ensureArrayChatContent(chat);

    // נשמור בפורמט עקבי (כמו שכבר היה לך: type/content)
    chat.chat_content.push({
      timestamp: new Date(),
      type: "user",
      content: String(message),
    });

    // עדכון ספירת מילים
    chat.total_words = (chat.total_words || 0) + countWords(String(message));

    await chat.save();

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/chat/ai-response
 * Body: { chatId?, message, context? }
 *
 */
exports.getAIResponse = async (req, res) => {
  try {
    const { chatId, message, context } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: "message is required" });
    }

    const response = await aiService.generateResponse(String(message), context);

    // save in AI chatbot
    if (chatId) {
      const chat = await Chat.findById(chatId);
      if (chat) {
        ensureArrayChatContent(chat);

        chat.chat_content.push({
          timestamp: new Date(),
          type: "bot",
          content: String(response),
        });

        chat.total_words = (chat.total_words || 0) + countWords(String(response));

        await chat.save();
      }
    }

    return res.json({ success: true, response });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
