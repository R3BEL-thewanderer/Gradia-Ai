/**
 * GRADIA - Authentication Routes
 * 
 * POST /api/auth/register - Register new user
 * POST /api/auth/login - User login
 * POST /api/auth/google - Google OAuth
 * GET /api/auth/me - Get current user
 * PUT /api/auth/profile - Update profile
 * POST /api/auth/onboarding - Complete onboarding
 * PATCH /api/auth/onboarding/step - Update onboarding step
 * POST /api/auth/refresh - Refresh token
 * POST /api/auth/logout - Logout
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// ==========================================
// VALIDATION RULES
// ==========================================

const registerValidation = [
    body('email')
        .isEmail().withMessage('Please enter a valid email address')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
        .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain a number'),
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters')
];

const loginValidation = [
    body('email')
        .isEmail().withMessage('Please enter a valid email address')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
];

const googleAuthValidation = [
    body('code')
        .optional()
        .isString().withMessage('Authorization code must be a string'),
    body('googleId')
        .optional()
        .isString().withMessage('Google ID must be a string'),
    body('email')
        .optional()
        .isEmail().withMessage('Valid email is required')
        .normalizeEmail(),
    body('name')
        .optional()
        .trim()
];

const profileUpdateValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('educationLevel')
        .optional()
        .isIn(['high_school', 'undergraduate', 'postgraduate', 'professional', 'other'])
        .withMessage('Invalid education level'),
    body('goals')
        .optional()
        .isArray().withMessage('Goals must be an array')
];

// ==========================================
// PUBLIC ROUTES (No authentication required)
// ==========================================

/**
 * Register new user
 * @route POST /api/auth/register
 * @body {string} email - User email
 * @body {string} password - User password (min 8 chars, mixed case, number)
 * @body {string} name - User name
 */
router.post('/register', registerValidation, authController.register);

/**
 * Login user
 * @route POST /api/auth/login
 * @body {string} email - User email
 * @body {string} password - User password
 */
router.post('/login', loginValidation, authController.login);

/**
 * Google OAuth login/register
 * @route POST /api/auth/google
 * @body {string} googleId - Google OAuth ID
 * @body {string} email - User email
 * @body {string} name - Optional user name
 * @body {string} profilePicture - Optional profile picture URL
 */
router.post('/google', googleAuthValidation, authController.googleAuth);

/**
 * Refresh access token
 * @route POST /api/auth/refresh
 * @body {string} refreshToken - Refresh token
 */
router.post('/refresh', authController.refreshToken);

// ==========================================
// PROTECTED ROUTES (Authentication required)
// ==========================================

/**
 * Get current user
 * @route GET /api/auth/me
 * @header {string} Authorization - Bearer token
 */
router.get('/me', authenticateToken, authController.getCurrentUser);

/**
 * Update user profile
 * @route PUT /api/auth/profile
 * @header {string} Authorization - Bearer token
 * @body {string} name - Optional name
 * @body {string} educationLevel - Optional education level
 * @body {array} goals - Optional goals array
 */
router.put('/profile', authenticateToken, profileUpdateValidation, authController.updateProfile);

/**
 * Complete onboarding
 * @route POST /api/auth/onboarding
 * @header {string} Authorization - Bearer token
 * @body {string} educationLevel - Education level
 * @body {array} goals - Study goals
 * @body {array} selectedCourses - Initial courses
 */
router.post('/onboarding', authenticateToken, authController.completeOnboarding);

/**
 * Update onboarding step progress
 * @route PATCH /api/auth/onboarding/step
 * @header {string} Authorization - Bearer token
 * @body {number} step - Current step (1-4)
 * @body {object} data - Step data
 */
router.patch('/onboarding/step', authenticateToken, authController.updateOnboardingStep);

/**
 * Logout user
 * @route POST /api/auth/logout
 * @header {string} Authorization - Bearer token
 */
router.post('/logout', authenticateToken, authController.logout);

module.exports = router;
