/**
 * GRADIA - Quiz Routes
 * 
 * POST /api/ai/quiz/generate - Generate quiz
 * POST /api/ai/quiz/:id/start - Start quiz
 * POST /api/ai/quiz/:id/submit - Submit answers
 * GET /api/ai/quiz/history - Quiz history
 * GET /api/ai/quiz/stats - Quiz statistics
 * GET /api/ai/quiz/:id - Get quiz
 * DELETE /api/ai/quiz/:id - Delete quiz
 */

const express = require('express');
const router = express.Router();

const quizController = require('../controllers/quizController');
const { authenticateToken, requireActivePlan } = require('../middleware/auth');
const { checkUsageLimit } = require('../middleware/rateLimiter');

// All routes require authentication
router.use(authenticateToken);

/**
 * Generate quiz using AI
 * @route POST /api/ai/quiz/generate
 * @body {string} topicId - Optional topic ID
 * @body {string} courseId - Optional course ID
 * @body {string} customContent - Optional custom content
 * @body {string} topicTitle - Topic title
 * @body {string} subject - Subject name
 * @body {number} numberOfQuestions - Number of questions (default: 10)
 * @body {string} difficulty - easy/medium/hard
 * @body {array} questionTypes - Types of questions
 * @body {number} timeLimit - Time limit in minutes
 */
router.post(
    '/quiz/generate',
    // requireActivePlan(['free', 'pro', 'student', 'elite']), // Disabled for development
    checkUsageLimit('quizzes'),
    quizController.generateQuiz
);

/**
 * Get quiz history
 * @route GET /api/ai/quiz/history
 * @query {string} topicId - Filter by topic
 * @query {string} courseId - Filter by course
 * @query {string} status - Filter by status
 */
router.get('/quiz/history', quizController.getQuizHistory);

/**
 * Get quiz statistics
 * @route GET /api/ai/quiz/stats
 */
router.get('/quiz/stats', quizController.getQuizStats);

/**
 * Get a specific quiz
 * @route GET /api/ai/quiz/:quizId
 */
router.get('/quiz/:quizId', quizController.getQuiz);

/**
 * Start a quiz attempt
 * @route POST /api/ai/quiz/:quizId/start
 */
router.post('/quiz/:quizId/start', quizController.startQuiz);

/**
 * Submit quiz answers
 * @route POST /api/ai/quiz/:quizId/submit
 * @body {array} answers - Array of { questionId, answer }
 */
router.post('/quiz/:quizId/submit', quizController.submitQuiz);

/**
 * Delete a quiz
 * @route DELETE /api/ai/quiz/:quizId
 */
router.delete('/quiz/:quizId', quizController.deleteQuiz);

module.exports = router;
