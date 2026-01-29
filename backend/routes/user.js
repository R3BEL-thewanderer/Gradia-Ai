/**
 * GRADIA - User Routes
 * 
 * GET /api/users/subscription - Get subscription details
 * GET /api/users/usage - Get AI usage and limits
 * GET /api/users/stats - Get study statistics
 * GET /api/users/plans - Get all available plans
 * PUT /api/users/settings - Update settings
 * DELETE /api/users/account - Delete account
 * GET /api/users/export - Export user data
 */

const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');

// ==========================================
// PUBLIC ROUTES
// ==========================================

/**
 * Get all available subscription plans
 * @route GET /api/users/plans
 */
router.get('/plans', userController.getPlans);

// ==========================================
// PROTECTED ROUTES
// ==========================================

// All routes below require authentication
router.use(authenticateToken);

/**
 * Get user's subscription details
 * @route GET /api/users/subscription
 * @header {string} Authorization - Bearer token
 */
router.get('/subscription', userController.getSubscription);

/**
 * Get user's AI usage and remaining limits
 * @route GET /api/users/usage
 * @header {string} Authorization - Bearer token
 */
router.get('/usage', userController.getUsage);

/**
 * Get user's study statistics
 * @route GET /api/users/stats
 * @header {string} Authorization - Bearer token
 */
router.get('/stats', userController.getStats);

/**
 * Update user settings
 * @route PUT /api/users/settings
 * @header {string} Authorization - Bearer token
 * @body {number} weeklyGoalHours - Weekly study goal
 * @body {object} notifications - Notification preferences
 * @body {string} theme - UI theme
 */
router.put('/settings', userController.updateSettings);

/**
 * Delete user account
 * @route DELETE /api/users/account
 * @header {string} Authorization - Bearer token
 * @body {string} password - User password (if not Google account)
 * @body {string} confirmation - Must be "DELETE MY ACCOUNT"
 */
router.delete('/account', userController.deleteAccount);

/**
 * Export user data (GDPR compliance)
 * @route GET /api/users/export
 * @header {string} Authorization - Bearer token
 */
router.get('/export', userController.exportData);

module.exports = router;
