// src/routes/chatRoute.js - קובץ מתוקן עם הנתיבים החסרים
import mongoose from 'mongoose'; 
import express from 'express';
import { 
  startChatController,
  addMessageController,
  endChatController,
  getConversationFlow,
  getUserChatsController,     // ← הוסף את זה לייבוא
  getChatDetailsController    // ← הוסף את זה לייבוא
} from '../controllers/chatController.js';

const router = express.Router();

// נתיבי צ'אט
router.post('/start', startChatController);        // התחלת שיחה
router.post('/message', addMessageController);     // הוספת הודעה
router.post('/end', endChatController);            // סיום שיחה

// נתיבי היסטוריה - החסרים!
router.get('/user/:userId', getUserChatsController);     // ← הוסף את זה
router.get('/:chatId', getChatDetailsController);        // ← הוסף את זה

// נתיבי פלואים
router.get('/flow/:userId', getConversationFlow);  // שליפת נתב שיחה
router.get('/flow/id/:flowId', async (req, res) => {
  try {
    const { flowId } = req.params;
    const flow = await mongoose.connection.db
      .collection('conversationflows')
      .findOne({ _id: new mongoose.Types.ObjectId(flowId) });

    if (!flow) return res.status(404).json({ success: false, message: 'Flow לא נמצא' });

    res.json({ success: true, flow });
  } catch (error) {
    console.error('Fetch flow by ID error:', error);
    res.status(500).json({ success: false, message: 'שגיאה בשליפת ה-Flow', error: error.message });
  }
});

export default router;