import express from 'express';
import { generateFullPromptFromData} from '../controllers/promptController.js';

const router = express.Router();

router.post('/generate-full', generateFullPromptFromData);

export default router;