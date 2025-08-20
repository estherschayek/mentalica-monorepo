import express from 'express';
import { startChatController, addMessageController, endChatController } from '../controllers/chatController.js';
import { check } from '../middlewares/userMiddleware.js';

const router = express.Router();

router.use(checkUserIP);

router.post('/start', startChatController);
router.post('/message', addMessageController);
router.post('/end', endChatController);

export default router;
