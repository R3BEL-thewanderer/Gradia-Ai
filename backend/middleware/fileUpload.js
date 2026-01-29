/**
 * GRADIA - File Upload Middleware
 * 
 * Multer configuration for handling file uploads
 * Temporarily stores files locally, then uploads to Cloud Storage
 * 
 * Max file sizes:
 * - General documents: 10MB
 * - Verification documents: 5MB
 * - Selfies: 3MB
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// ==========================================
// STORAGE CONFIGURATION
// ==========================================

// Ensure temp directory exists
const TEMP_DIR = path.join(__dirname, '../temp/uploads');
if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Disk storage for temporary file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, TEMP_DIR);
    },
    filename: (req, file, cb) => {
        // Generate unique filename
        const uniqueId = uuidv4();
        const ext = path.extname(file.originalname);
        const safeName = file.originalname
            .replace(ext, '')
            .replace(/[^a-zA-Z0-9]/g, '_')
            .substring(0, 50);
        cb(null, `${Date.now()}_${uniqueId}_${safeName}${ext}`);
    }
});

// ==========================================
// FILE FILTERS
// ==========================================

// General document filter
const documentFilter = (req, file, cb) => {
    const allowedMimes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type not allowed. Accepted: PDF, DOCX, DOC, TXT, JPG, PNG`), false);
    }
};

// Verification document filter (includes images)
const verificationFilter = (req, file, cb) => {
    const allowedMimes = [
        'application/pdf',
        'image/jpeg',
        'image/png'
    ];

    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type not allowed for verification. Accepted: PDF, JPG, PNG`), false);
    }
};

// Profile picture filter (images only)
const imageFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

// ==========================================
// MULTER INSTANCES
// ==========================================

/**
 * Upload for study documents (attached to topics)
 * Max: 10MB
 */
const uploadDocument = multer({
    storage,
    fileFilter: documentFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
        files: 5 // Max 5 files at once
    }
});

/**
 * Upload for verification documents
 * Max: 5MB per file, 3 files (ID, bonafide, selfie)
 */
const uploadVerification = multer({
    storage,
    fileFilter: verificationFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 3
    }
});

/**
 * Upload for profile picture
 * Max: 3MB
 */
const uploadProfilePicture = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 3 * 1024 * 1024, // 3MB
        files: 1
    }
});

/**
 * Upload for selfie (verification)
 * Max: 3MB
 */
const uploadSelfie = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 3 * 1024 * 1024, // 3MB
        files: 1
    }
});

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Clean up temporary file after processing
 * @param {string} filePath - Path to temporary file
 */
const cleanupTempFile = async (filePath) => {
    try {
        if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);
        }
    } catch (error) {
        console.error('Failed to cleanup temp file:', error.message);
    }
};

/**
 * Clean up all temporary files from a request
 * @param {object} req - Express request object
 */
const cleanupRequestFiles = async (req) => {
    const files = [];

    if (req.file) {
        files.push(req.file.path);
    }

    if (req.files) {
        if (Array.isArray(req.files)) {
            files.push(...req.files.map(f => f.path));
        } else {
            // Multiple fields (e.g., { studentId: [...], bonafide: [...] })
            Object.values(req.files).forEach(fieldFiles => {
                files.push(...fieldFiles.map(f => f.path));
            });
        }
    }

    await Promise.all(files.map(cleanupTempFile));
};

/**
 * Get file info for API response
 * @param {object} file - Multer file object
 * @returns {object} - File info
 */
const getFileInfo = (file) => ({
    filename: file.originalname,
    tempPath: file.path,
    mimeType: file.mimetype,
    size: file.size,
    sizeFormatted: formatFileSize(file.size)
});

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted size
 */
const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

/**
 * Middleware to handle multer errors
 */
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File size exceeds the maximum limit',
                code: 'FILE_TOO_LARGE',
                maxSize: '10MB'
            });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                error: 'Too many files uploaded',
                code: 'TOO_MANY_FILES'
            });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                error: 'Unexpected file field',
                code: 'UNEXPECTED_FIELD'
            });
        }
    }

    if (err.message && err.message.includes('File type')) {
        return res.status(400).json({
            success: false,
            error: err.message,
            code: 'INVALID_FILE_TYPE'
        });
    }

    next(err);
};

// ==========================================
// CLEAN UP OLD TEMP FILES (Scheduled Task)
// ==========================================

/**
 * Clean up temp files older than 1 hour
 * Should be run periodically (e.g., every 30 minutes)
 */
const cleanupOldTempFiles = async () => {
    try {
        const oneHourAgo = Date.now() - (60 * 60 * 1000);
        const files = await fs.promises.readdir(TEMP_DIR);

        for (const file of files) {
            const filePath = path.join(TEMP_DIR, file);
            const stats = await fs.promises.stat(filePath);

            if (stats.mtimeMs < oneHourAgo) {
                await fs.promises.unlink(filePath);
            }
        }
    } catch (error) {
        console.error('Temp cleanup error:', error.message);
    }
};

// Run cleanup every 30 minutes
setInterval(cleanupOldTempFiles, 30 * 60 * 1000);

module.exports = {
    uploadDocument,
    uploadVerification,
    uploadProfilePicture,
    uploadSelfie,
    cleanupTempFile,
    cleanupRequestFiles,
    getFileInfo,
    handleUploadError,
    TEMP_DIR
};
