/**
 * GRADIA - File Controller
 * 
 * Handles file upload, retrieval, and deletion
 * Files stored in Google Cloud Storage: gradia-user-uploads
 */

const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');

const {
    CloudStorageClient,
    getFilePath,
    isAllowedFileType,
    isValidFileSize,
    config
} = require('../config/storage');
const { extractText, cleanText, truncateText } = require('../utils/fileParser');
const { cleanupTempFile } = require('../middleware/fileUpload');

// ==========================================
// FILE METADATA SCHEMA (embedded in Course model)
// For standalone file tracking, you could create a File model
// ==========================================

/**
 * Upload a file to Cloud Storage
 * POST /api/files/upload
 * 
 * @body {file} file - The file to upload (multipart/form-data)
 * @body {string} type - File category (documents, verification, profile)
 * @body {boolean} extractContent - Whether to extract text content
 */
const uploadFile = async (req, res, next) => {
    let tempFilePath = null;

    try {
        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded',
                code: 'NO_FILE'
            });
        }

        tempFilePath = req.file.path;
        const { type = 'documents', extractContent = false } = req.body;

        // Validate file type
        if (!isAllowedFileType(req.file.mimetype)) {
            await cleanupTempFile(tempFilePath);
            return res.status(400).json({
                success: false,
                error: 'File type not allowed',
                code: 'INVALID_FILE_TYPE',
                allowedTypes: [...config.allowedTypes.documents, ...config.allowedTypes.images]
            });
        }

        // Validate file size
        if (!isValidFileSize(req.file.size)) {
            await cleanupTempFile(tempFilePath);
            return res.status(400).json({
                success: false,
                error: `File size exceeds maximum limit of ${config.limits.maxFileSize / (1024 * 1024)}MB`,
                code: 'FILE_TOO_LARGE',
                maxSize: config.limits.maxFileSize
            });
        }

        // Check if Cloud Storage is configured
        if (!CloudStorageClient.isConfigured()) {
            await cleanupTempFile(tempFilePath);
            return res.status(503).json({
                success: false,
                error: 'File storage service is not available',
                code: 'STORAGE_UNAVAILABLE'
            });
        }

        // Generate storage path
        const fileId = uuidv4();
        const storagePath = getFilePath(req.user._id.toString(), type, req.file.originalname);

        // Upload to Cloud Storage
        const uploadResult = await CloudStorageClient.uploadFromPath(tempFilePath, storagePath, {
            contentType: req.file.mimetype,
            originalFilename: req.file.originalname,
            userId: req.user._id.toString()
        });

        // Extract text content if requested (for documents)
        let extractedContent = null;
        if (extractContent && config.allowedTypes.documents.includes(req.file.mimetype)) {
            const fileBuffer = await fs.readFile(tempFilePath);
            const extraction = await extractText(fileBuffer, req.file.mimetype);

            if (extraction.success) {
                extractedContent = {
                    text: truncateText(cleanText(extraction.text), 100000), // Limit to 100k chars
                    numPages: extraction.numPages,
                    hasContent: !!extraction.text
                };
            }
        }

        // Cleanup temp file
        await cleanupTempFile(tempFilePath);

        // Return success response
        res.status(201).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                fileId,
                filename: req.file.originalname,
                storagePath,
                size: req.file.size,
                sizeFormatted: formatFileSize(req.file.size),
                mimeType: req.file.mimetype,
                type,
                extractedContent,
                uploadedAt: new Date().toISOString()
            }
        });
    } catch (error) {
        // Cleanup temp file on error
        if (tempFilePath) {
            await cleanupTempFile(tempFilePath);
        }
        next(error);
    }
};

/**
 * Get a file (returns signed URL for download)
 * GET /api/files/:fileId
 * 
 * @param {string} fileId - The storage path or file identifier
 */
const getFile = async (req, res, next) => {
    try {
        const { fileId } = req.params;
        const { download = false } = req.query;

        // Decode the file path (it may be base64 encoded)
        let storagePath;
        try {
            storagePath = Buffer.from(fileId, 'base64').toString('utf-8');
        } catch {
            storagePath = fileId;
        }

        // Verify file belongs to user (path should contain user ID)
        const userId = req.user._id.toString();
        if (!storagePath.includes(`users/${userId}/`)) {
            return res.status(403).json({
                success: false,
                error: 'You do not have permission to access this file',
                code: 'ACCESS_DENIED'
            });
        }

        // Check if Cloud Storage is configured
        if (!CloudStorageClient.isConfigured()) {
            return res.status(503).json({
                success: false,
                error: 'File storage service is not available',
                code: 'STORAGE_UNAVAILABLE'
            });
        }

        // Get signed URL
        const signedUrl = await CloudStorageClient.getSignedUrl(storagePath, 60); // 1 hour

        // Get file metadata
        let metadata;
        try {
            metadata = await CloudStorageClient.getFileMetadata(storagePath);
        } catch (e) {
            metadata = null;
        }

        res.json({
            success: true,
            data: {
                url: signedUrl,
                expiresIn: 3600, // seconds
                filename: path.basename(storagePath),
                size: metadata?.size,
                contentType: metadata?.contentType,
                created: metadata?.created
            }
        });
    } catch (error) {
        if (error.message === 'File not found') {
            return res.status(404).json({
                success: false,
                error: 'File not found',
                code: 'NOT_FOUND'
            });
        }
        next(error);
    }
};

/**
 * Delete a file from Cloud Storage
 * DELETE /api/files/:fileId
 * 
 * @param {string} fileId - The storage path or file identifier
 */
const deleteFile = async (req, res, next) => {
    try {
        const { fileId } = req.params;

        // Decode the file path
        let storagePath;
        try {
            storagePath = Buffer.from(fileId, 'base64').toString('utf-8');
        } catch {
            storagePath = fileId;
        }

        // Verify file belongs to user
        const userId = req.user._id.toString();
        if (!storagePath.includes(`users/${userId}/`)) {
            return res.status(403).json({
                success: false,
                error: 'You do not have permission to delete this file',
                code: 'ACCESS_DENIED'
            });
        }

        // Check if Cloud Storage is configured
        if (!CloudStorageClient.isConfigured()) {
            return res.status(503).json({
                success: false,
                error: 'File storage service is not available',
                code: 'STORAGE_UNAVAILABLE'
            });
        }

        // Delete file
        const deleted = await CloudStorageClient.deleteFile(storagePath);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                error: 'File not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            message: 'File deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * List all files for a user
 * GET /api/files/user/:userId
 * 
 * @param {string} userId - User ID (must match authenticated user)
 * @query {string} type - Filter by type (documents, verification, profile)
 */
const listUserFiles = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { type } = req.query;

        // Verify user can only access their own files
        if (userId !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                error: 'You can only view your own files',
                code: 'ACCESS_DENIED'
            });
        }

        // Check if Cloud Storage is configured
        if (!CloudStorageClient.isConfigured()) {
            return res.status(503).json({
                success: false,
                error: 'File storage service is not available',
                code: 'STORAGE_UNAVAILABLE'
            });
        }

        // Build prefix for listing
        let prefix = `users/${userId}/`;
        if (type) {
            prefix += `${type}/`;
        }

        // List files
        const files = await CloudStorageClient.listFiles(prefix);

        // Format response
        const formattedFiles = files.map(file => ({
            name: path.basename(file.name),
            path: file.name,
            pathEncoded: Buffer.from(file.name).toString('base64'),
            size: file.size,
            sizeFormatted: formatFileSize(file.size),
            contentType: file.contentType,
            type: extractFileType(file.name),
            created: file.created,
            updated: file.updated
        }));

        res.json({
            success: true,
            data: {
                files: formattedFiles,
                count: formattedFiles.length,
                prefix
            }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Extract file type from storage path
 * @param {string} path - Storage path
 * @returns {string}
 */
function extractFileType(filePath) {
    const parts = filePath.split('/');
    if (parts.length >= 3) {
        return parts[2]; // users/{userId}/{type}/...
    }
    return 'unknown';
}

module.exports = {
    uploadFile,
    getFile,
    deleteFile,
    listUserFiles
};
