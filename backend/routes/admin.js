/**
 * GRADIA - Admin Routes
 * 
 * GET /api/admin/stats - Platform statistics
 * GET /api/admin/users - User list
 * GET /api/admin/users/:id - User details
 * PUT /api/admin/users/:id - Update user
 * GET /api/admin/revenue - Revenue stats
 * GET /api/admin/health - System health
 */

const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin, requireSuperAdmin } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// ==========================================
// STATISTICS
// ==========================================

/**
 * Get platform-wide statistics
 * @route GET /api/admin/stats
 */
router.get('/stats', adminController.getPlatformStats);

/**
 * Get system health and metrics
 * @route GET /api/admin/health
 */
router.get('/health', adminController.getSystemHealth);

// ==========================================
// USER MANAGEMENT
// ==========================================

/**
 * Get user list with filters
 * @route GET /api/admin/users
 * @query {string} search - Search by name or email
 * @query {string} plan - Filter by plan
 * @query {string} status - Filter by status
 * @query {boolean} verified - Filter by verification
 * @query {string} sortBy - Sort field
 * @query {string} sortOrder - asc or desc
 */
router.get('/users', adminController.getUserList);

/**
 * Get specific user details
 * @route GET /api/admin/users/:userId
 */
router.get('/users/:userId', adminController.getUserDetails);

/**
 * Update user (admin action)
 * @route PUT /api/admin/users/:userId
 * @body {string} plan - Update plan
 * @body {string} status - Update status
 * @body {string} role - Update role (super admin only)
 * @body {boolean} isStudentVerified - Update verification
 */
router.put('/users/:userId', adminController.updateUser);

// ==========================================
// REVENUE
// ==========================================

/**
 * Get revenue statistics
 * @route GET /api/admin/revenue
 * @query {string} period - Time period (e.g. 7d, 30d, 90d)
 */
router.get('/revenue', adminController.getRevenueStats);

module.exports = router;
