import express from 'express';
import {
  getChatUsers,
  getConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
} from '../controllers/chatController.js';
import { authenticate } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for chat attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/chats';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'chat-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const uploadAttachment = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const router = express.Router();

router.get('/users', authenticate, getChatUsers);
router.get('/conversations', authenticate, getConversations);
router.get('/messages/:userId', authenticate, getMessages);
router.post('/send', authenticate, uploadAttachment.single('file'), sendMessage);
router.get('/unread-count', authenticate, getUnreadCount);

export default router;
