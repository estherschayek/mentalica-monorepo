import express from 'express';
import { createUser, getUserByIP } from '../controllers/userController.js';

const router = express.Router();

router.post('/', createUser);
router.get('/:ip', getUserByIP);

export default router;
