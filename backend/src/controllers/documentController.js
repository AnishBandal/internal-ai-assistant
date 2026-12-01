import path from 'path';
import fs from 'fs/promises';
import Document from '../models/Document.js';
import { AppError } from '../middleware/errorHandler.js';
import { triggerIngestion } from '../utils/aiService.js';

/**
 * @desc    Upload document
 * @route   POST /api/documents/upload
 * @access  Private (Admin only)
 */
export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload a file', 400));
    }

    const { description, category, tags } = req.body;

    // Determine file type
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    let fileType = 'other';
    if (fileExtension === '.pdf') fileType = 'pdf';
    else if (fileExtension === '.docx') fileType = 'docx';
    else if (fileExtension === '.txt') fileType = 'txt';
    else if (['.jpg', '.jpeg', '.png'].includes(fileExtension)) fileType = 'image';

    // Create document record
    const document = await Document.create({
      companyId: req.user.companyId,
      uploadedBy: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileType,
      metadata: {
        description,
        category,
        tags: tags ? JSON.parse(tags) : []
      }
    });

    // Trigger AI ingestion asynchronously
    triggerIngestion(document._id, req.user.companyId, req.file.path)
      .catch(error => {
        console.error('Ingestion error:', error);
      });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: { document }
    });
  } catch (error) {
    // If error occurs, delete the uploaded file
    if (req.file) {
      await fs.unlink(req.file.path).catch(err => console.error('File cleanup error:', err));
    }
    next(error);
  }
};

/**
 * @desc    Get all documents for company
 * @route   GET /api/documents
 * @access  Private
 */
export const getDocuments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, fileType } = req.query;

    const query = { 
      companyId: req.user.companyId,
      isActive: true
    };

    if (status) query.ingestionStatus = status;
    if (fileType) query.fileType = fileType;

    const documents = await Document.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Document.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        documents,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single document
 * @route   GET /api/documents/:id
 * @access  Private
 */
export const getDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      isActive: true
    }).populate('uploadedBy', 'name email');

    if (!document) {
      return next(new AppError('Document not found', 404));
    }

    res.status(200).json({
      success: true,
      data: { document }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update document metadata
 * @route   PUT /api/documents/:id
 * @access  Private (Admin only)
 */
export const updateDocument = async (req, res, next) => {
  try {
    const { description, category, tags } = req.body;

    const document = await Document.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      isActive: true
    });

    if (!document) {
      return next(new AppError('Document not found', 404));
    }

    // Update metadata
    if (description !== undefined) document.metadata.description = description;
    if (category !== undefined) document.metadata.category = category;
    if (tags !== undefined) document.metadata.tags = tags;

    await document.save();

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: { document }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete document
 * @route   DELETE /api/documents/:id
 * @access  Private (Admin only)
 */
export const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      isActive: true
    });

    if (!document) {
      return next(new AppError('Document not found', 404));
    }

    // Soft delete
    document.isActive = false;
    await document.save();

    // Optionally, delete physical file
    try {
      await fs.unlink(document.filePath);
    } catch (err) {
      console.error('File deletion error:', err);
    }

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get document statistics
 * @route   GET /api/documents/stats
 * @access  Private (Admin only)
 */
export const getDocumentStats = async (req, res, next) => {
  try {
    const stats = await Document.aggregate([
      {
        $match: {
          companyId: req.user.companyId,
          isActive: true
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          totalSize: { $sum: '$fileSize' },
          pending: {
            $sum: { $cond: [{ $eq: ['$ingestionStatus', 'pending'] }, 1, 0] }
          },
          processing: {
            $sum: { $cond: [{ $eq: ['$ingestionStatus', 'processing'] }, 1, 0] }
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$ingestionStatus', 'completed'] }, 1, 0] }
          },
          failed: {
            $sum: { $cond: [{ $eq: ['$ingestionStatus', 'failed'] }, 1, 0] }
          }
        }
      }
    ]);

    const fileTypeStats = await Document.aggregate([
      {
        $match: {
          companyId: req.user.companyId,
          isActive: true
        }
      },
      {
        $group: {
          _id: '$fileType',
          count: { $sum: 1 },
          totalSize: { $sum: '$fileSize' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overall: stats[0] || {
          total: 0,
          totalSize: 0,
          pending: 0,
          processing: 0,
          completed: 0,
          failed: 0
        },
        byFileType: fileTypeStats
      }
    });
  } catch (error) {
    next(error);
  }
};
