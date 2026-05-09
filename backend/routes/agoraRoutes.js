import express from 'express';
import { generateToken } from '../controllers/agoraController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/token/:channelName', authenticate, generateToken);

export default router;
