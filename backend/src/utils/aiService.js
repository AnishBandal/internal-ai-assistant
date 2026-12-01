import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import Document from '../models/Document.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://34.136.64.153:8000';
const AI_SERVICE_API_KEY = process.env.AI_SERVICE_API_KEY || 'sk-company-123-secret';
const AI_COMPANY_ID = process.env.AI_COMPANY_ID || 'company_123';

/**
 * Query AI service for answer
 */
export const queryAI = async ({ question, companyId, userId }) => {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/chat`,
      {
        question
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_SERVICE_API_KEY}`,
          'X-Company-Id': AI_COMPANY_ID
        },
        timeout: 60000 // 60 seconds for chat
      }
    );

    return {
      answer: response.data.answer || 'I apologize, but I couldn\'t find relevant information in the documents.',
      isAnswered: response.data.isAnswered !== false,
      confidence: response.data.confidence || 0,
      sources: response.data.sources || [],
      tokenCount: response.data.tokenCount,
      model: response.data.model
    };
  } catch (error) {
    console.error('AI Service Error:', error.message);
    
    // Detailed error logging
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - AI service took too long to respond');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('Connection refused - AI service is not reachable');
    }
    
    // Return fallback response with more specific error message
    let fallbackMessage = 'I apologize, but I\'m experiencing technical difficulties. Please try again later.';
    
    if (error.code === 'ECONNABORTED') {
      fallbackMessage = 'The request took too long to process. Please try asking a simpler question or try again later.';
    } else if (error.code === 'ECONNREFUSED') {
      fallbackMessage = 'Unable to reach the AI service. Please contact your administrator.';
    } else if (error.response?.status === 401) {
      fallbackMessage = 'Authentication error with AI service. Please contact your administrator.';
    } else if (error.response?.status === 404) {
      fallbackMessage = 'AI service endpoint not found. Please contact your administrator.';
    }
    
    return {
      answer: fallbackMessage,
      isAnswered: false,
      confidence: 0,
      sources: []
    };
  }
};

/**
 * Trigger document ingestion in AI service
 */
export const triggerIngestion = async (documentId, companyId, filePath) => {
  try {
    // Create form data with the actual file
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));

    const response = await axios.post(
      `${AI_SERVICE_URL}/upload`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${AI_SERVICE_API_KEY}`,
          'X-Company-Id': AI_COMPANY_ID
        },
        timeout: 120000, // 2 minutes for file upload
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      }
    );

    // Update document status
    await Document.findByIdAndUpdate(documentId, {
      ingestionStatus: 'completed',
      vectorStoreId: response.data.file_id || response.data.id || documentId.toString()
    });

    console.log('Document ingestion successful:', response.data);
    return response.data;
  } catch (error) {
    console.error('Ingestion Error:', error.message);
    
    // Detailed error logging
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    } else if (error.code === 'ECONNABORTED') {
      console.error('Upload timeout - File took too long to upload');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('Connection refused - AI service is not reachable');
    }
    
    // Update document status to failed with detailed error
    let errorMessage = error.response?.data?.error || error.message;
    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Upload timeout - file too large or service is slow';
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = 'AI service is not reachable';
    }
    
    await Document.findByIdAndUpdate(documentId, {
      ingestionStatus: 'failed',
      ingestionError: errorMessage
    });

    throw error;
  }
};

/**
 * Update ingestion status (to be called by AI service webhook)
 */
export const updateIngestionStatus = async (documentId, status, vectorStoreId, error) => {
  try {
    const update = {
      ingestionStatus: status
    };

    if (vectorStoreId) {
      update.vectorStoreId = vectorStoreId;
    }

    if (error) {
      update.ingestionError = error;
    }

    await Document.findByIdAndUpdate(documentId, update);
  } catch (err) {
    console.error('Failed to update ingestion status:', err);
  }
};
