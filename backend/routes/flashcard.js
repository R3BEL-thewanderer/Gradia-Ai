/**
 * GRADIA - Flashcard Routes
 * 
 * POST /api/ai/flashcards/generate - Generate flashcards
 * GET /api/ai/flashcards - Get flashcards
 * GET /api/ai/flashcards/stats - Get statistics
 * GET /api/ai/flashcards/study-session - Start study session
 * PUT /api/ai/flashcards/:id/review - Record review
 * DELETE /api/ai/flashcards/:id - Delete flashcard
 */

const express = require('express');
const router = express.Router();

const flashcardController = require('../controllers/flashcardController');
const { authenticateToken, requireActivePlan } = require('../middleware/auth');
const { checkUsageLimit } = require('../middleware/rateLimiter');

// All routes require authentication
router.use(authenticateToken);

/**
 * Generate flashcards using AI
 * @route POST /api/ai/flashcards/generate
 * @body {string} topicId - Optional topic ID
 * @body {string} courseId - Optional course ID
 * @body {string} customContent - Optional custom content
 * @body {string} topicTitle - Topic title for generation
 * @body {number} numberOfCards - Number of cards (default: 10)
 * @body {string} difficulty - Difficulty level
 */
router.post(
    '/flashcards/generate',
    // requireActivePlan(['pro', 'student', 'elite']), // Disabled for development
    checkUsageLimit('flashcards'),
    flashcardController.generateFlashcards
);

/**
 * Get flashcards for user
 * @route GET /api/ai/flashcards
 * @query {string} topicId - Filter by topic
 * @query {string} courseId - Filter by course
 * @query {string} masteryLevel - Filter by mastery
 * @query {boolean} dueForReview - Only due cards
 */
router.get('/flashcards', flashcardController.getFlashcards);

/**
 * Get flashcard statistics
 * @route GET /api/ai/flashcards/stats
 */
router.get('/flashcards/stats', flashcardController.getFlashcardStats);

/**
 * Start a study session
 * @route GET /api/ai/flashcards/study-session
 * @query {string} topicId - Topic to study
 * @query {number} limit - Max cards
 */
router.get('/flashcards/study-session', flashcardController.startStudySession);

/**
 * Record flashcard review (SM-2 algorithm)
 * @route PUT /api/ai/flashcards/:flashcardId/review
 * @body {number} quality - Rating 0-5
 */
router.put('/flashcards/:flashcardId/review', flashcardController.updateMasteryLevel);

/**
 * Delete a flashcard
 * @route DELETE /api/ai/flashcards/:flashcardId
 */
router.delete('/flashcards/:flashcardId', flashcardController.deleteFlashcard);

module.exports = router;
