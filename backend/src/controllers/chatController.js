import Chat from '../models/Chat.js';
import Document from '../models/Document.js';
import { AppError } from '../middleware/errorHandler.js';
import { queryAI } from '../utils/aiService.js';

/**
 * @desc    Send chat message and get AI response
 * @route   POST /api/chat
 * @access  Private
 */
export const sendMessage = async (req, res, next) => {
  try {
    const { question, sessionId } = req.body;
    const startTime = Date.now();

    // Check if company has any documents ingested
    const documentCount = await Document.countDocuments({
      companyId: req.user.companyId,
      ingestionStatus: 'completed',
      isActive: true
    });

    if (documentCount === 0) {
      return res.status(200).json({
        success: true,
        data: {
          chat: {
            question,
            answer: 'I apologize, but I don\'t have access to any company documents yet. Please ask your administrator to upload relevant documents so I can assist you.',
            isAnswered: false,
            sources: []
          }
        }
      });
    }

    // Query AI service
    const aiResponse = await queryAI({
      question,
      companyId: req.user.companyId.toString(),
      userId: req.user._id.toString()
    });

    const responseTime = Date.now() - startTime;

    // Process sources and link to documents
    const sources = await Promise.all(
      (aiResponse.sources || []).map(async (source) => {
        let documentId = null;
        let documentName = source.documentName || 'Unknown';

        if (source.documentId) {
          const doc = await Document.findById(source.documentId);
          if (doc) {
            documentId = doc._id;
            documentName = doc.originalName;
          }
        }

        return {
          documentId,
          documentName,
          pageNumber: source.pageNumber,
          snippet: source.snippet,
          relevanceScore: source.relevanceScore
        };
      })
    );

    // Create chat record
    const chat = await Chat.create({
      companyId: req.user.companyId,
      userId: req.user._id,
      question,
      answer: aiResponse.answer,
      isAnswered: aiResponse.isAnswered !== false,
      confidence: aiResponse.confidence,
      sources,
      sessionId,
      metadata: {
        responseTime,
        tokenCount: aiResponse.tokenCount,
        model: aiResponse.model
      }
    });

    res.status(200).json({
      success: true,
      data: {
        chat: {
          id: chat._id,
          question: chat.question,
          answer: chat.answer,
          isAnswered: chat.isAnswered,
          confidence: chat.confidence,
          sources: chat.sources,
          createdAt: chat.createdAt
        }
      }
    });
  } catch (error) {
    // If AI service fails, save as unanswered
    try {
      await Chat.create({
        companyId: req.user.companyId,
        userId: req.user._id,
        question: req.body.question,
        answer: 'I apologize, but I\'m having trouble processing your request right now. Please try again later or contact support.',
        isAnswered: false,
        sessionId: req.body.sessionId
      });
    } catch (dbError) {
      console.error('Failed to save error chat:', dbError);
    }

    next(error);
  }
};

/**
 * @desc    Get chat history for user
 * @route   GET /api/chat/history
 * @access  Private
 */
export const getChatHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, sessionId } = req.query;

    const query = {
      userId: req.user._id,
      companyId: req.user.companyId
    };

    if (sessionId) query.sessionId = sessionId;

    const chats = await Chat.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v')
      .lean();

    const total = await Chat.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        chats,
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
 * @desc    Get single chat
 * @route   GET /api/chat/:id
 * @access  Private
 */
export const getChat = async (req, res, next) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      companyId: req.user.companyId
    }).populate('sources.documentId', 'originalName fileType');

    if (!chat) {
      return next(new AppError('Chat not found', 404));
    }

    // Ensure user can only access their own chats (unless admin)
    if (req.user.role !== 'admin' && chat.userId.toString() !== req.user._id.toString()) {
      return next(new AppError('Access denied', 403));
    }

    res.status(200).json({
      success: true,
      data: { chat }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit feedback for chat
 * @route   POST /api/chat/:id/feedback
 * @access  Private
 */
export const submitFeedback = async (req, res, next) => {
  try {
    const { isHelpful, rating, comment } = req.body;

    const chat = await Chat.findOne({
      _id: req.params.id,
      userId: req.user._id,
      companyId: req.user.companyId
    });

    if (!chat) {
      return next(new AppError('Chat not found', 404));
    }

    chat.feedback = {
      isHelpful,
      rating,
      comment,
      submittedAt: new Date()
    };

    await chat.save();

    res.status(200).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { chat }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete chat
 * @route   DELETE /api/chat/:id
 * @access  Private
 */
export const deleteChat = async (req, res, next) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      userId: req.user._id,
      companyId: req.user.companyId
    });

    if (!chat) {
      return next(new AppError('Chat not found', 404));
    }

    await chat.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
