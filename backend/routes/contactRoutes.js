import express from 'express';
import {
  submitMessage,
  getMessages,
  updateMessageStatus,
  deleteMessage
} from '../controllers/contactController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Public route for submitting the form
router.post('/', submitMessage);

// Admin routes for managing messages
router.get('/', authenticate, getMessages);
router.put('/:id/status', authenticate, updateMessageStatus);
router.delete('/:id', authenticate, deleteMessage);

export default router;
