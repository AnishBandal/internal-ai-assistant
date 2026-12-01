import express from 'express';
import {
  sendMessage,
  getChatHistory,
  getChat,
  submitFeedback,
  deleteChat
} from '../controllers/chatController.js';
import { authenticate } from '../middleware/auth.js';
import { validateChat, validateObjectId, validatePagination, validateFeedback } from '../middleware/validator.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Chat routes
router.post('/', validateChat, sendMessage);
router.get('/history', validatePagination, getChatHistory);
router.get('/:id', validateObjectId('id'), getChat);
router.post('/:id/feedback', validateObjectId('id'), validateFeedback, submitFeedback);
router.delete('/:id', validateObjectId('id'), deleteChat);

export default router;
