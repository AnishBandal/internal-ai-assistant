import Chat from '../models/Chat.js';
import Document from '../models/Document.js';
import User from '../models/User.js';

/**
 * @desc    Get analytics overview
 * @route   GET /api/analytics/overview
 * @access  Private (Admin only)
 */
export const getOverview = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage = { companyId: req.user.companyId };
    if (Object.keys(dateFilter).length > 0) {
      matchStage.createdAt = dateFilter;
    }

    // Total users
    const totalUsers = await User.countDocuments({
      companyId: req.user.companyId,
      isActive: true
    });

    // Total documents
    const totalDocuments = await Document.countDocuments({
      companyId: req.user.companyId,
      isActive: true
    });

    // Total chats
    const totalChats = await Chat.countDocuments(matchStage);

    // Unanswered questions count
    const unansweredCount = await Chat.countDocuments({
      ...matchStage,
      isAnswered: false
    });

    // Average response time
    const responseTimeStats = await Chat.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          avgResponseTime: { $avg: '$metadata.responseTime' },
          maxResponseTime: { $max: '$metadata.responseTime' },
          minResponseTime: { $min: '$metadata.responseTime' }
        }
      }
    ]);

    // User activity
    const activeUsers = await Chat.distinct('userId', matchStage);

    // Daily chat counts
    const dailyChats = await Chat.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers,
          totalDocuments,
          totalChats,
          unansweredCount,
          activeUsers: activeUsers.length,
          answerRate: totalChats > 0 ? ((totalChats - unansweredCount) / totalChats * 100).toFixed(2) : 0
        },
        performance: responseTimeStats[0] || {
          avgResponseTime: 0,
          maxResponseTime: 0,
          minResponseTime: 0
        },
        trends: {
          dailyChats
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get unanswered questions
 * @route   GET /api/analytics/unanswered
 * @access  Private (Admin only)
 */
export const getUnansweredQuestions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const unanswered = await Chat.find({
      companyId: req.user.companyId,
      isAnswered: false
    })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Chat.countDocuments({
      companyId: req.user.companyId,
      isAnswered: false
    });

    res.status(200).json({
      success: true,
      data: {
        unanswered,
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
 * @desc    Get frequently asked questions
 * @route   GET /api/analytics/faq
 * @access  Private (Admin only)
 */
export const getFAQ = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const faq = await Chat.aggregate([
      {
        $match: {
          companyId: req.user.companyId,
          isAnswered: true
        }
      },
      {
        $group: {
          _id: { $toLower: '$question' },
          question: { $first: '$question' },
          answer: { $first: '$answer' },
          count: { $sum: 1 },
          avgConfidence: { $avg: '$confidence' },
          lastAsked: { $max: '$createdAt' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: Number(limit) }
    ]);

    res.status(200).json({
      success: true,
      data: { faq }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user activity statistics
 * @route   GET /api/analytics/user-activity
 * @access  Private (Admin only)
 */
export const getUserActivity = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage = { companyId: req.user.companyId };
    if (Object.keys(dateFilter).length > 0) {
      matchStage.createdAt = dateFilter;
    }

    const userActivity = await Chat.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$userId',
          totalQuestions: { $sum: 1 },
          answeredQuestions: {
            $sum: { $cond: ['$isAnswered', 1, 0] }
          },
          lastActivity: { $max: '$createdAt' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          userId: '$_id',
          name: '$user.name',
          email: '$user.email',
          totalQuestions: 1,
          answeredQuestions: 1,
          lastActivity: 1
        }
      },
      { $sort: { totalQuestions: -1 } },
      { $limit: 50 }
    ]);

    res.status(200).json({
      success: true,
      data: { userActivity }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get document usage statistics
 * @route   GET /api/analytics/document-usage
 * @access  Private (Admin only)
 */
export const getDocumentUsage = async (req, res, next) => {
  try {
    const documentUsage = await Chat.aggregate([
      {
        $match: {
          companyId: req.user.companyId,
          'sources.0': { $exists: true }
        }
      },
      { $unwind: '$sources' },
      {
        $group: {
          _id: '$sources.documentId',
          timesReferenced: { $sum: 1 },
          avgRelevance: { $avg: '$sources.relevanceScore' }
        }
      },
      {
        $lookup: {
          from: 'documents',
          localField: '_id',
          foreignField: '_id',
          as: 'document'
        }
      },
      { $unwind: { path: '$document', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          documentId: '$_id',
          documentName: '$document.originalName',
          fileType: '$document.fileType',
          timesReferenced: 1,
          avgRelevance: 1
        }
      },
      { $sort: { timesReferenced: -1 } },
      { $limit: 20 }
    ]);

    res.status(200).json({
      success: true,
      data: { documentUsage }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get feedback summary
 * @route   GET /api/analytics/feedback
 * @access  Private (Admin only)
 */
export const getFeedbackSummary = async (req, res, next) => {
  try {
    const feedbackStats = await Chat.aggregate([
      {
        $match: {
          companyId: req.user.companyId,
          'feedback.isHelpful': { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          helpful: {
            $sum: { $cond: ['$feedback.isHelpful', 1, 0] }
          },
          notHelpful: {
            $sum: { $cond: ['$feedback.isHelpful', 0, 1] }
          },
          avgRating: { $avg: '$feedback.rating' }
        }
      }
    ]);

    const recentFeedback = await Chat.find({
      companyId: req.user.companyId,
      'feedback.comment': { $exists: true, $ne: '' }
    })
      .populate('userId', 'name email')
      .select('question answer feedback createdAt')
      .sort({ 'feedback.submittedAt': -1 })
      .limit(10)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        stats: feedbackStats[0] || {
          totalFeedback: 0,
          helpful: 0,
          notHelpful: 0,
          avgRating: 0
        },
        recentFeedback
      }
    });
  } catch (error) {
    next(error);
  }
};
