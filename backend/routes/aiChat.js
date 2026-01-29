/**
 * GRADIA - AI Chat Routes
 * 
 * POST /api/ai/chat - Send message
 * GET /api/ai/chat/history/:conversationId - Get conversation
 * GET /api/ai/chat/conversations - List all conversations
 * DELETE /api/ai/chat/:conversationId - Delete conversation
 * POST /api/ai/chat/archive - Archive old conversations
 */

const express = require('express');
const router = express.Router();

const aiChatController = require('../controllers/aiChatController');
const { authenticateToken } = require('../middleware/auth');
const { checkUsageLimit } = require('../middleware/rateLimiter');

// All routes require authentication
router.use(authenticateToken);

/**
 * Send a message to AI
 * @route POST /api/ai/chat
 * @body {string} message - User message
 * @body {string} conversationId - Optional existing conversation ID
 * @body {object} context - Optional context { topicId, courseId, documentContent }
 */
router.post('/chat', checkUsageLimit('chat'), aiChatController.sendMessage);

/**
 * Get conversation history
 * @route GET /api/ai/chat/history/:conversationId
 */
router.get('/chat/history/:conversationId', aiChatController.getConversationHistory);

/**
 * Get all conversations for user
 * @route GET /api/ai/chat/conversations
 * @query {boolean} archived - Include archived
 * @query {number} limit - Max results
 */
router.get('/chat/conversations', aiChatController.getConversations);

/**
 * Delete a conversation
 * @route DELETE /api/ai/chat/:conversationId
 */
router.delete('/chat/:conversationId', aiChatController.deleteConversation);

/**
 * Archive old conversations (30+ days inactive)
 * @route POST /api/ai/chat/archive
 */
router.post('/chat/archive', aiChatController.archiveOldConversations);

module.exports = router;
