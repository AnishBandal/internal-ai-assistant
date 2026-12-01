import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Company ID is required'],
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  question: {
    type: String,
    required: [true, 'Question is required'],
    trim: true,
    maxlength: [2000, 'Question cannot exceed 2000 characters']
  },
  answer: {
    type: String,
    required: [true, 'Answer is required']
  },
  isAnswered: {
    type: Boolean,
    default: true
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1
  },
  sources: [{
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document'
    },
    documentName: String,
    pageNumber: Number,
    snippet: String,
    relevanceScore: Number
  }],
  feedback: {
    isHelpful: Boolean,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: Date
  },
  metadata: {
    responseTime: Number,
    tokenCount: Number,
    model: String
  },
  sessionId: {
    type: String,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
chatSchema.index({ companyId: 1, userId: 1, createdAt: -1 });
chatSchema.index({ companyId: 1, createdAt: -1 });
chatSchema.index({ userId: 1, createdAt: -1 });
chatSchema.index({ isAnswered: 1, companyId: 1 });
chatSchema.index({ question: 'text' }); // Text index for search

const Chat = mongoose.model('Chat', chatSchema);

export default Chat;
