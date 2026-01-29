/**
 * GRADIA - Analytics Routes
 * 
 * GET /api/analytics/stats - User statistics
 * GET /api/analytics/charts - Progress charts
 * GET /api/analytics/usage - AI usage metrics
 * GET /api/analytics/subjects - Subject performance
 */

const express = require('express');
const router = express.Router();

const analyticsController = require('../controllers/analyticsController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

/**
 * Get comprehensive user statistics
 * @route GET /api/analytics/stats
 * @query {string} period - Time period (e.g. 7d, 30d, 90d)
 */
router.get('/stats', analyticsController.getUserStats);

/**
 * Get progress charts data
 * @route GET /api/analytics/charts
 * @query {number} days - Number of days (default: 7)
 */
router.get('/charts', analyticsController.getProgressCharts);

/**
 * Get AI usage metrics
 * @route GET /api/analytics/usage
 */
router.get('/usage', analyticsController.getUsageMetrics);

/**
 * Get subject/course performance breakdown
 * @route GET /api/analytics/subjects
 */
router.get('/subjects', analyticsController.getSubjectPerformance);

module.exports = router;
