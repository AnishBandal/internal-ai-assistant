import express from 'express';
import {
  getOverview,
  getUnansweredQuestions,
  getFAQ,
  getUserActivity,
  getDocumentUsage,
  getFeedbackSummary
} from '../controllers/analyticsController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validatePagination } from '../middleware/validator.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate, authorize('admin'));

// Analytics routes
router.get('/overview', getOverview);
router.get('/unanswered', validatePagination, getUnansweredQuestions);
router.get('/faq', getFAQ);
router.get('/user-activity', getUserActivity);
router.get('/document-usage', getDocumentUsage);
router.get('/feedback', getFeedbackSummary);

export default router;
