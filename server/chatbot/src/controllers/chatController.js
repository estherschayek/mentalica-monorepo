// src/controllers/chatController.js - עדכון עם תמיכה בסוגי מצוקה
import Chat from '../models/chatModel.js';
import User from '../models/userModel.js';
import { FlowProcessor } from '../services/flowProcessor.js';
import { countWords, isWordLimitReached, getWordStats } from '../utils/chatHelpers.js';
import { sendFeedbackEmail } from '../services/verificationService.js'; // נוסיף את זה
import mongoose from 'mongoose';

// התחלת שיחה חדשה - עם תמיכה בסוגי מצוקה
export const startChatController = async (req, res) => {
  try {
    const { userId, distressType } = req.body; // ← הוספת distressType
    if (!userId) {
      return res.status(400).json({ success: false, message: 'נדרש מזהה משתמש' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'משתמש לא נמצא' });
    }

    // שליפת נתב - קודם מנסים לפי סוג מצוקה, אחר כך fallback
    let flow = null;
    
    if (distressType) {
      // נסיון ראשון: חיפוש לפי סוג מצוקה
      flow = await mongoose.connection.db
        .collection('conversationflows')
        .findOne({ distressType });
      
      console.log(`חיפוש נתב לסוג מצוקה: ${distressType}`, flow ? 'נמצא' : 'לא נמצא');
    }
    
    if (!flow) {
      // fallback: לקיחת הנתב הראשון שנמצא
      flow = await mongoose.connection.db
        .collection('conversationflows')
        .findOne({});
      
      console.log('שימוש בנתב ברירת מחדל:', flow ? flow.name : 'לא נמצא');
    }

    if (!flow) {
      return res.status(404).json({ success: false, message: 'לא נמצא נתב שיחה' });
    }

    // יצירת שיחה עם הודעת פתיחה
    const chat = await Chat.create({
      userId,
      flowId: flow._id,
      distressType: distressType || 'general', // ← שמירת סוג המצוקה
      currentActionIndex: 0,
      messages: [{
        sender: 'bot',
        text: flow?.introMessage || `שלום ${user.name}!`,
        actionType: 'greeting',
        createdAt: new Date()
      }]
    });

    // שמירת סוג המצוקה במשתמש (אם זו שיחה ראשונה)
    if (distressType && !user.distressType) {
      user.distressType = distressType;
      await user.save();
    }

    // הכנת השלב הראשון
    const nextStep = await FlowProcessor.getNextAction(chat);
    let nextStepData = null;
    
    if (nextStep) {
      nextStepData = FlowProcessor.formatAction(nextStep.action);
    }

    res.status(201).json({
      success: true,
      message: 'שיחה התחילה בהצלחה',
      data: {
        chatId: chat._id,
        userId: user._id,
        userName: user.name,
        distressType: chat.distressType,
        flowName: flow.name,
        messages: chat.messages,
        nextStep: nextStepData
      }
    });

  } catch (error) {
    console.error('Start chat error:', error);
    res.status(500).json({ success: false, message: 'שגיאה בהתחלת השיחה' });
  }
};

// הוספת הודעה ומעבר לשלב הבא - ללא שינוי
export const addMessageController = async (req, res) => {
  try {
    const { chatId, message, selectedOption } = req.body;
    
    if (!chatId) {
      return res.status(400).json({ success: false, message: 'נדרש מזהה שיחה' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, message: 'שיחה לא נמצאה' });
    }

    if (chat.endedAt) {
      return res.status(400).json({ success: false, message: 'השיחה כבר הסתיימה' });
    }

    // בדיקת מגבלת מילים לפני הוספה
    const userInput = selectedOption || message || '';
    const newWords = userInput.trim().split(/\s+/).length;
    const currentWords = countWords(chat.messages);
    
    if (currentWords + newWords >= 500) {
      return await endChatWithWordLimit(chat, res);
    }

    // הוספת הודעת המשתמש
    chat.messages.push({
      sender: 'user',
      text: userInput,
      selectedOption: selectedOption,
      createdAt: new Date()
    });

    // מעבר לשלב הבא
    const nextStep = await FlowProcessor.getNextAction(chat);
    
    if (!nextStep) {
      // אין שלב הבא - סיום נתב
      return await endChatFlowComplete(chat, res);
    }

    // יצירת הודעת הבוט
    const botMessage = FlowProcessor.createBotMessage(nextStep.action, nextStep.index);
    if (botMessage) {
      chat.messages.push(botMessage);
    }

    // עדכון מצב השיחה
    chat.currentActionIndex = nextStep.index;
    chat.currentStep = nextStep.action.id;

    // בדיקת מגבלת מילים אחרי הוספת הבוט
    if (isWordLimitReached(chat.messages)) {
      return await endChatWithWordLimit(chat, res);
    }

    await chat.save();

    const wordStats = getWordStats(chat.messages);
    const nextStepFormatted = FlowProcessor.formatAction(nextStep.action);

    res.json({
      success: true,
      message: 'מעבר לשלב הבא הצליח',
      data: {
        chatId: chat._id,
        messages: chat.messages,
        totalWords: wordStats.total,
        isEnded: false,
        nextStep: nextStepFormatted
      }
    });

  } catch (error) {
    console.error('Add message error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'שגיאה בעיבוד השלב',
      error: error.message 
    });
  }
};

// סיום שיחה בגלל מגבלת מילים - עם מייל אוטומטי
async function endChatWithWordLimit(chat, res) {
  chat.messages.push({
    sender: 'bot',
    text: FlowProcessor.getDefaultEndMessage(),
    actionType: 'endConversation',
    createdAt: new Date()
  });
  chat.endedAt = new Date();
  chat.endReason = 'word_limit';
  await chat.save();

  const wordStats = getWordStats(chat.messages);

  // שליחת מייל משוב אוטומטי
  try {
    const user = await User.findById(chat.userId);
    if (user && user.email) {
      await sendFeedbackEmail(user.email, user.name, chat._id);
      console.log(`נשלח מייל משוב למשתמש: ${user.email}`);
    }
  } catch (emailError) {
    console.error('שגיאה בשליחת מייל משוב:', emailError);
    // ממשיכים גם אם המייל נכשל
  }

  return res.json({
    success: true,
    message: 'השיחה הסתיימה - הגעת למגבלת 500 מילים',
    data: {
      chatId: chat._id,
      messages: chat.messages,
      totalWords: wordStats.total,
      isEnded: true,
      endReason: 'word_limit'
    }
  });
}

// סיום שיחה בגלל סיום נתב - עם מייל אוטומטי
async function endChatFlowComplete(chat, res) {
  chat.messages.push({
    sender: 'bot',
    text: FlowProcessor.getDefaultEndMessage(),
    actionType: 'endConversation',
    createdAt: new Date()
  });
  chat.endedAt = new Date();
  chat.endReason = 'flow_complete';
  await chat.save();

  const wordStats = getWordStats(chat.messages);

  // שליחת מייל משוב אוטומטי
  try {
    const user = await User.findById(chat.userId);
    if (user && user.email) {
      await sendFeedbackEmail(user.email, user.name, chat._id);
      console.log(`נשלח מייל משוב למשתמש: ${user.email}`);
    }
  } catch (emailError) {
    console.error('שגיאה בשליחת מייל משוב:', emailError);
    // ממשיכים גם אם המייל נכשל
  }

  return res.json({
    success: true,
    message: 'השיחה הסתיימה - הנתב הושלם',
    data: {
      chatId: chat._id,
      messages: chat.messages,
      totalWords: wordStats.total,
      isEnded: true,
      endReason: 'flow_complete'
    }
  });
}

// סיום שיחה ידני - עם מייל אוטומטי
export const endChatController = async (req, res) => {
  try {
    const { chatId } = req.body;
    const chat = await Chat.findById(chatId);
    
    if (!chat) {
      return res.status(404).json({ success: false, message: 'שיחה לא נמצאה' });
    }
    
    if (!chat.endedAt) {
      chat.endedAt = new Date();
      chat.endReason = 'manual';
      await chat.save();

      // שליחת מייל משוב אוטומטי
      try {
        const user = await User.findById(chat.userId);
        if (user && user.email) {
          await sendFeedbackEmail(user.email, user.name, chat._id);
          console.log(`נשלח מייל משוב למשתמש: ${user.email}`);
        }
      } catch (emailError) {
        console.error('שגיאה בשליחת מייל משוב:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'השיחה הסתיימה בהצלחה',
      data: { 
        chatId: chat._id, 
        endedAt: chat.endedAt,
        endReason: chat.endReason
      }
    });
    
  } catch (error) {
    console.error('End chat error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// שליפת היסטוריית שיחות - ללא שינוי
export const getUserChatsController = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'משתמש לא נמצא' });
    }

    const chats = await Chat.find({ userId })
      .sort({ startedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .lean();

    const processedChats = chats.map(chat => ({
      id: chat._id,
      startedAt: chat.startedAt,
      endedAt: chat.endedAt,
      isActive: !chat.endedAt,
      messagesCount: chat.messages?.length || 0,
      totalWords: countWords(chat.messages),
      currentStep: chat.currentStep,
      distressType: chat.distressType,
      endReason: chat.endReason
    }));

    res.json({
      success: true,
      message: 'היסטוריית שיחות נטענה בהצלחה',
      data: {
        userId,
        userName: user.name,
        chats: processedChats
      }
    });

  } catch (error) {
    console.error('Get user chats error:', error);
    res.status(500).json({
      success: false,
      message: 'שגיאה בשליפת היסטוריית השיחות'
    });
  }
};

// שליפת שיחה מסוימת - ללא שינוי
export const getChatDetailsController = async (req, res) => {
  try {
    const { chatId } = req.params;
    const chat = await Chat.findById(chatId).populate('userId', 'name email');
    
    if (!chat) {
      return res.status(404).json({ success: false, message: 'שיחה לא נמצאה' });
    }

    const wordStats = getWordStats(chat.messages);

    res.json({
      success: true,
      data: {
        id: chat._id,
        userId: chat.userId._id,
        userName: chat.userId.name,
        startedAt: chat.startedAt,
        endedAt: chat.endedAt,
        messages: chat.messages,
        wordStats,
        currentStep: chat.currentStep,
        distressType: chat.distressType,
        endReason: chat.endReason
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: 'שגיאה בשליפת השיחה' });
  }
};

// שליפת נתב - ללא שינוי
export const getConversationFlow = async (req, res) => {
  try {
    const flow = await mongoose.connection.db
      .collection('conversationflows')
      .findOne({});
    
    if (!flow) {
      return res.status(404).json({ success: false, message: 'לא נמצא נתב שיחה' });
    }
    
    res.json({
      success: true,
      flow: flow,
      message: 'נתב שיחה נטען בהצלחה'
    });
    
  } catch (error) {
    res.status(500).json({ success: false, message: 'שגיאה בשליפת נתב השיחה' });
  }
};