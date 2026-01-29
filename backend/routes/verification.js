/**
 * GRADIA - Verification Routes
 * 
 * User routes:
 * POST /api/verification/submit - Submit verification
 * GET /api/verification/status - Get status
 * POST /api/verification/resubmit - Resubmit after rejection
 * 
 * Admin routes:
 * GET /api/verification/admin/pending - List pending
 * GET /api/verification/admin/stats - Statistics
 * GET /api/verification/admin/:id - Get details
 * POST /api/verification/admin/:id/approve - Approve
 * POST /api/verification/admin/:id/reject - Reject
 */

const express = require('express');
const router = express.Router();

const verificationController = require('../controllers/verificationController');
const { authenticateToken } = require('../middleware/auth');
const { uploadVerification, handleUploadError } = require('../middleware/fileUpload');

// All routes require authentication
router.use(authenticateToken);

// ==========================================
// USER ROUTES
// ==========================================

/**
 * Submit verification request
 * @route POST /api/verification/submit
 * @body {file} document - Verification document (PDF, JPEG, PNG)
 * @body {string} institutionName - Name of institution
 * @body {string} institutionType - Type (university, college, school)
 * @body {string} studentId - Student ID (optional)
 * @body {string} documentType - Type of document (student_id, enrollment_letter, etc.)
 */
router.post(
    '/submit',
    uploadVerification.single('document'),
    handleUploadError,
    verificationController.submitVerification
);

/**
 * Get verification status
 * @route GET /api/verification/status
 */
router.get('/status', verificationController.getVerificationStatus);

/**
 * Resubmit verification after rejection
 * @route POST /api/verification/resubmit
 * @body {file} document - New verification document
 * @body {string} institutionName - Updated institution name (optional)
 * @body {string} documentType - Document type
 */
router.post(
    '/resubmit',
    uploadVerification.single('document'),
    handleUploadError,
    verificationController.resubmitVerification
);

// ==========================================
// ADMIN ROUTES
// Requires admin role (checked in controller or add middleware)
// ==========================================

/**
 * List pending verifications
 * @route GET /api/verification/admin/pending
 * @query {number} page - Page number
 * @query {number} limit - Items per page
 */
router.get('/admin/pending', verificationController.listPendingVerifications);

/**
 * Get verification statistics
 * @route GET /api/verification/admin/stats
 */
router.get('/admin/stats', verificationController.getVerificationStats);

/**
 * Get verification details
 * @route GET /api/verification/admin/:verificationId
 */
router.get('/admin/:verificationId', verificationController.getVerificationDetails);

/**
 * Approve verification
 * @route POST /api/verification/admin/:verificationId/approve
 * @body {string} notes - Approval notes (optional)
 */
router.post('/admin/:verificationId/approve', verificationController.approveVerification);

/**
 * Reject verification
 * @route POST /api/verification/admin/:verificationId/reject
 * @body {string} reason - Rejection reason (required)
 */
router.post('/admin/:verificationId/reject', verificationController.rejectVerification);

module.exports = router;
