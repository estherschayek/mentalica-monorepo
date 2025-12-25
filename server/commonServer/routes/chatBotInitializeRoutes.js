const express = require("express");
const router = express.Router();
const ChatBotInitializeService = require("../services/ChatBotInitializeService");

// Get all chatbot initializations
router.get("/", async (req, res, next) => {
  try {
    const chatbotInitializes = await ChatBotInitializeService.getAllChatBotInitializes();
    res.json({ success: true, data: chatbotInitializes });
  } catch (error) {
    next(error);
  }
});

// Get chatbot initialization by ID
router.get("/:id", async (req, res, next) => {
  try {
    const chatbotInit = await ChatBotInitializeService.getChatBotInitializeById(req.params.id);
    res.json({ success: true, data: chatbotInit });
  } catch (error) {
    next(error);
  }
});

// Get chatbot initializations by organization
router.get("/organization/:organizationId", async (req, res, next) => {
  try {
    const chatbotInitializes = await ChatBotInitializeService.getChatBotInitializeByOrganization(req.params.organizationId);
    res.json({ success: true, data: chatbotInitializes });
  } catch (error) {
    next(error);
  }
});

// Create new chatbot initialization
router.post("/", async (req, res, next) => {
  try {
    const newChatBotInit = await ChatBotInitializeService.addChatBotInitialize(req.body);
    res.status(201).json({ 
      success: true, 
      data: newChatBotInit, 
      message: 'אתחול צ\'אטבוט נוצר בהצלחה' 
    });
  } catch (error) {
    next(error);
  }
});

// Update chatbot initialization
router.put("/:id", async (req, res, next) => {
  try {
    const updated = await ChatBotInitializeService.updateChatBotInitialize(req.params.id, req.body);
    res.json({ 
      success: true, 
      data: updated, 
      message: 'אתחול צ\'אטבוט עודכן בהצלחה' 
    });
  } catch (error) {
    next(error);
  }
});

// Delete chatbot initialization
router.delete("/:id", async (req, res, next) => {
  try {
    await ChatBotInitializeService.deleteChatBotInitialize(req.params.id);
    res.json({ 
      success: true, 
      message: "אתחול צ'אטבוט נמחק בהצלחה" 
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

