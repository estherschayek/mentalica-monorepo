// server/controllers/chatController.js
const Chat = require("../../commonServer/models/Chat");
const Router = require("../../commonServer/models/Router");
const aiService = require("../services/aiService");
const { queueVectorizeChat } = require("../services/vectorDbService");


function countWords(text) {
  if (!text || typeof text !== "string") return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function ensureArrayChatContent(chat) {
  if (!Array.isArray(chat.chat_content)) chat.chat_content = [];
}


exports.startConversation = async (req, res) => {
  try {
    const { userId, topic, ipAddress } = req.body;

    if (!userId || !topic) {
      return res.status(400).json({
        success: false,
        message: "userId and topic are required",
      });
    }

    const topicStr = String(topic);

    // router (אופציונלי)
    const router = await Router.findOne({ topic: topicStr, is_active: true }).sort({ priority: -1 });

    const chat = await Chat.create({
      user_id: userId,
      topic: topicStr,
      router_used: router?.name || null,
      status: "active",
      chat_content: [],
      start_time: new Date(),
      end_time: null,
      ip_address: ipAddress || null,
      total_words: 0,
      therapist_requested: false,
      matched_therapist_id: null,
    });

    return res.json({ success: true, chat });
  } catch (err) {
    console.error("startConversation ERROR:", err?.message, err?.stack);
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

    chat.chat_content.push({
      timestamp: new Date(),
      type: "user",
      content: String(message),
    });

    chat.total_words = (chat.total_words || 0) + countWords(String(message));
    await chat.save();
    if (status === "ended") {
      queueVectorizeChat(chatId, "updateChatStatus");
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("handleMessage ERROR:", err?.message, err?.stack);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/chat/ai-response
 * Body: { chatId?, message, context? }
 */
exports.getAIResponse = async (req, res) => {
  try {
    const { chatId, message, context } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: "message is required" });
    }

    const response = await aiService.generateResponse(String(message), context);

    // אם יש chatId – נשמור גם בצ'אט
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
    console.error("getAIResponse ERROR:", err?.message, err?.stack);
    return res.status(500).json({ success: false, error: err.message });
  }
};

exports.getAllUserChats = async(req,res)=>{
  try {
    const { userId } = req.body;
    const userChats = await Chat.find({ user_id: userId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: userChats });
  } catch (error) {
    console.error("getAllUserChats ERROR:", error?.message, error?.stack);
    return res.status(500).json({ success: false, error: error.message });
  }
}

exports.updateChatStatus = async (req, res) => {
  try {
    const { chatId, status } = req.body;
    
    if (!chatId || !status) {
      return res.status(400).json({
        success: false,
        message: "chatId and status are required",
      });
    }

    // Validate status
    const validStatuses = ["active", "ended", "abandoned"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, message: "Chat not found" });
    }

    chat.status = status;
    
    // If status is ended, set end_time
    if (status === "ended" && !chat.end_time) {
      chat.end_time = new Date();
    }
    
    await chat.save();

    return res.json({ success: true, chat });
  } catch (err) {
    console.error("updateChatStatus ERROR:", err?.message, err?.stack);
    return res.status(500).json({ success: false, error: err.message });
  }
};