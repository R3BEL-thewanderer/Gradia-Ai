/**
 * GRADIA - Google Cloud Storage Configuration
 * 
 * Handles file uploads to GCS bucket: gradia-user-uploads
 * Supports documents (PDF, DOCX, TXT) and images
 */

const { Storage } = require('@google-cloud/storage');
const path = require('path');

// ==========================================
// CONFIGURATION
// ==========================================
const config = {
  bucket: {
    name: process.env.STORAGE_BUCKET_NAME || 'gradia-user-uploads',
    location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1'
  },
  limits: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxFilesPerUpload: 5
  },
  allowedTypes: {
    documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
    images: ['image/jpeg', 'image/png', 'image/webp']
  },
  signedUrl: {
    expirationMinutes: 60 // URLs valid for 1 hour
  }
};

// ==========================================
// INITIALIZE STORAGE CLIENT
// ==========================================
let storage;
let bucket;

try {
  // Initialize with Application Default Credentials or service account key
  storage = new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || 'gradia-485304'
  });
  bucket = storage.bucket(config.bucket.name);
} catch (error) {
  console.error('Cloud Storage initialization error:', error.message);
  console.warn('File uploads will not work until Cloud Storage is configured.');
}

// ==========================================
// STORAGE CLIENT CLASS
// ==========================================
class CloudStorageClient {
  /**
   * Upload a file to Cloud Storage
   * @param {Buffer} fileBuffer - File contents
   * @param {string} destination - Destination path in bucket
   * @param {object} metadata - File metadata
   * @returns {Promise<object>} - Upload result with URL
   */
  static async uploadFile(fileBuffer, destination, metadata = {}) {
    if (!bucket) {
      throw new Error('Cloud Storage not initialized');
    }

    const file = bucket.file(destination);

    const options = {
      resumable: false,
      contentType: metadata.contentType || 'application/octet-stream',
      metadata: {
        cacheControl: 'public, max-age=31536000',
        metadata: {
          originalFilename: metadata.originalFilename,
          uploadedBy: metadata.userId,
          uploadedAt: new Date().toISOString()
        }
      }
    };

    await file.save(fileBuffer, options);

    // Make file publicly accessible or use signed URLs
    // For private files, we'll use signed URLs
    const publicUrl = `https://storage.googleapis.com/${config.bucket.name}/${destination}`;

    return {
      success: true,
      path: destination,
      bucket: config.bucket.name,
      publicUrl,
      size: fileBuffer.length,
      contentType: metadata.contentType
    };
  }

  /**
   * Upload file from local path
   * @param {string} localPath - Path to local file
   * @param {string} destination - Destination path in bucket
   * @param {object} metadata - File metadata
   * @returns {Promise<object>}
   */
  static async uploadFromPath(localPath, destination, metadata = {}) {
    if (!bucket) {
      throw new Error('Cloud Storage not initialized');
    }

    const options = {
      destination,
      resumable: false,
      metadata: {
        contentType: metadata.contentType || 'application/octet-stream',
        metadata: {
          originalFilename: metadata.originalFilename || path.basename(localPath),
          uploadedBy: metadata.userId,
          uploadedAt: new Date().toISOString()
        }
      }
    };

    await bucket.upload(localPath, options);

    return {
      success: true,
      path: destination,
      bucket: config.bucket.name
    };
  }

  /**
   * Generate a signed URL for private file access
   * @param {string} filePath - Path to file in bucket
   * @param {number} expirationMinutes - URL expiration time
   * @returns {Promise<string>} - Signed URL
   */
  static async getSignedUrl(filePath, expirationMinutes = config.signedUrl.expirationMinutes) {
    if (!bucket) {
      throw new Error('Cloud Storage not initialized');
    }

    const file = bucket.file(filePath);

    const [exists] = await file.exists();
    if (!exists) {
      throw new Error('File not found');
    }

    const [signedUrl] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + expirationMinutes * 60 * 1000
    });

    return signedUrl;
  }

  /**
   * Delete a file from Cloud Storage
   * @param {string} filePath - Path to file in bucket
   * @returns {Promise<boolean>}
   */
  static async deleteFile(filePath) {
    if (!bucket) {
      throw new Error('Cloud Storage not initialized');
    }

    const file = bucket.file(filePath);

    const [exists] = await file.exists();
    if (!exists) {
      return false; // File doesn't exist
    }

    await file.delete();
    return true;
  }

  /**
   * List files in a directory
   * @param {string} prefix - Directory prefix to list
   * @returns {Promise<array>}
   */
  static async listFiles(prefix) {
    if (!bucket) {
      throw new Error('Cloud Storage not initialized');
    }

    const [files] = await bucket.getFiles({ prefix });

    return files.map(file => ({
      name: file.name,
      size: parseInt(file.metadata.size, 10),
      contentType: file.metadata.contentType,
      created: file.metadata.timeCreated,
      updated: file.metadata.updated
    }));
  }

  /**
   * Get file metadata
   * @param {string} filePath - Path to file
   * @returns {Promise<object>}
   */
  static async getFileMetadata(filePath) {
    if (!bucket) {
      throw new Error('Cloud Storage not initialized');
    }

    const file = bucket.file(filePath);
    const [metadata] = await file.getMetadata();

    return {
      name: file.name,
      size: parseInt(metadata.size, 10),
      contentType: metadata.contentType,
      created: metadata.timeCreated,
      updated: metadata.updated,
      customMetadata: metadata.metadata
    };
  }

  /**
   * Check if Cloud Storage is properly configured
   * @returns {boolean}
   */
  static isConfigured() {
    return !!bucket;
  }
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Generate storage path for user files
 * @param {string} userId - User ID
 * @param {string} type - File type (documents, verification, profile)
 * @param {string} filename - Original filename
 * @returns {string} - Storage path
 */
function getFilePath(userId, type, filename) {
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  const timestamp = Date.now();
  return `users/${userId}/${type}/${timestamp}_${sanitizedFilename}`;
}

/**
 * Get public URL for a file
 * @param {string} filePath - Storage path
 * @returns {string} - Public URL
 */
function getStorageUrl(filePath) {
  return `https://storage.googleapis.com/${config.bucket.name}/${filePath}`;
}

/**
 * Validate file type
 * @param {string} mimeType - File MIME type
 * @param {string} category - Category (documents, images, or all)
 * @returns {boolean}
 */
function isAllowedFileType(mimeType, category = 'all') {
  if (category === 'all') {
    return [...config.allowedTypes.documents, ...config.allowedTypes.images].includes(mimeType);
  }
  return config.allowedTypes[category]?.includes(mimeType) || false;
}

/**
 * Validate file size
 * @param {number} size - File size in bytes
 * @returns {boolean}
 */
function isValidFileSize(size) {
  return size > 0 && size <= config.limits.maxFileSize;
}

module.exports = {
  config,
  CloudStorageClient,
  getFilePath,
  getStorageUrl,
  isAllowedFileType,
  isValidFileSize
};
