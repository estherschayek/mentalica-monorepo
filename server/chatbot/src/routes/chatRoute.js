import express from 'express';
import { startChatController, addMessageController, endChatController } from '../controllers/chatController.js';
import { requireAuth } from '../middlewares/userMiddleware.js';

const router = express.Router();

// כל נתיבי הצ'אט דורשים אימות
router.use(requireAuth);

router.post('/start', startChatController);
router.post('/message', addMessageController);
router.post('/end', endChatController);

export default router;
