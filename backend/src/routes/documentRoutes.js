import express from 'express';
import {
  uploadDocument,
  getDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  getDocumentStats
} from '../controllers/documentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../utils/fileUpload.js';
import { validateDocumentMetadata, validateObjectId, validatePagination } from '../middleware/validator.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Document CRUD
router.post('/upload', authorize('admin'), upload.single('file'), uploadDocument);
router.get('/', validatePagination, getDocuments);
router.get('/stats', authorize('admin'), getDocumentStats);
router.get('/:id', validateObjectId('id'), getDocument);
router.put('/:id', authorize('admin'), validateObjectId('id'), validateDocumentMetadata, updateDocument);
router.delete('/:id', authorize('admin'), validateObjectId('id'), deleteDocument);

export default router;
