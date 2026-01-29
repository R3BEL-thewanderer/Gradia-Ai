/**
 * GRADIA - File Routes
 * 
 * POST /api/files/upload - Upload a file
 * GET /api/files/:fileId - Get file (signed URL)
 * DELETE /api/files/:fileId - Delete a file
 * GET /api/files/user/:userId - List user's files
 */

const express = require('express');
const router = express.Router();

const fileController = require('../controllers/fileController');
const { authenticateToken } = require('../middleware/auth');
const { uploadDocument, handleUploadError } = require('../middleware/fileUpload');

// ==========================================
// ALL ROUTES REQUIRE AUTHENTICATION
// ==========================================
router.use(authenticateToken);

/**
 * Upload a file
 * @route POST /api/files/upload
 * @header {string} Authorization - Bearer token
 * @body {file} file - File to upload (multipart/form-data)
 * @body {string} type - File category (documents, verification, profile)
 * @body {boolean} extractContent - Extract text from documents
 */
router.post(
    '/upload',
    uploadDocument.single('file'),
    handleUploadError,
    fileController.uploadFile
);

/**
 * Get a file (returns signed URL)
 * @route GET /api/files/:fileId
 * @header {string} Authorization - Bearer token
 * @param {string} fileId - Base64-encoded storage path
 * @query {boolean} download - Force download (optional)
 */
router.get('/:fileId', fileController.getFile);

/**
 * Delete a file
 * @route DELETE /api/files/:fileId
 * @header {string} Authorization - Bearer token
 * @param {string} fileId - Base64-encoded storage path
 */
router.delete('/:fileId', fileController.deleteFile);

/**
 * List all files for a user
 * @route GET /api/files/user/:userId
 * @header {string} Authorization - Bearer token
 * @param {string} userId - User ID
 * @query {string} type - Filter by type (documents, verification, profile)
 */
router.get('/user/:userId', fileController.listUserFiles);

module.exports = router;
