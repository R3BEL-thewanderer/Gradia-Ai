/**
 * GRADIA - File Parser Utility
 * 
 * Extracts text content from PDF and DOCX files
 * Used to provide context for AI features
 */

const fs = require('fs').promises;
const path = require('path');

// PDF parsing
let pdfParse;
try {
    pdfParse = require('pdf-parse');
} catch (e) {
    console.warn('pdf-parse not installed. PDF parsing will not be available.');
}

// DOCX parsing
let mammoth;
try {
    mammoth = require('mammoth');
} catch (e) {
    console.warn('mammoth not installed. DOCX parsing will not be available.');
}

// ==========================================
// TEXT EXTRACTION
// ==========================================

/**
 * Extract text content from a PDF file
 * @param {Buffer|string} input - File buffer or path
 * @returns {Promise<object>} - Extracted text and metadata
 */
async function extractTextFromPDF(input) {
    if (!pdfParse) {
        throw new Error('PDF parsing is not available. Please install pdf-parse.');
    }

    try {
        let buffer;

        // Handle both buffer and file path
        if (Buffer.isBuffer(input)) {
            buffer = input;
        } else if (typeof input === 'string') {
            buffer = await fs.readFile(input);
        } else {
            throw new Error('Input must be a Buffer or file path string');
        }

        const data = await pdfParse(buffer);

        return {
            success: true,
            text: data.text,
            numPages: data.numpages,
            numRenderedPages: data.numrender,
            info: {
                title: data.info?.Title || null,
                author: data.info?.Author || null,
                subject: data.info?.Subject || null,
                keywords: data.info?.Keywords || null,
                creator: data.info?.Creator || null,
                creationDate: data.info?.CreationDate || null
            },
            metadata: data.metadata,
            version: data.version
        };
    } catch (error) {
        return {
            success: false,
            error: `Failed to parse PDF: ${error.message}`,
            text: null
        };
    }
}

/**
 * Extract text content from a DOCX file
 * @param {Buffer|string} input - File buffer or path
 * @returns {Promise<object>} - Extracted text and metadata
 */
async function extractTextFromDOCX(input) {
    if (!mammoth) {
        throw new Error('DOCX parsing is not available. Please install mammoth.');
    }

    try {
        let buffer;

        // Handle both buffer and file path
        if (Buffer.isBuffer(input)) {
            buffer = input;
        } else if (typeof input === 'string') {
            buffer = await fs.readFile(input);
        } else {
            throw new Error('Input must be a Buffer or file path string');
        }

        // Extract raw text
        const textResult = await mammoth.extractRawText({ buffer });

        // Also get HTML for rich content (optional)
        const htmlResult = await mammoth.convertToHtml({ buffer });

        return {
            success: true,
            text: textResult.value,
            html: htmlResult.value,
            messages: textResult.messages.concat(htmlResult.messages),
            warnings: textResult.messages
                .filter(m => m.type === 'warning')
                .map(m => m.message)
        };
    } catch (error) {
        return {
            success: false,
            error: `Failed to parse DOCX: ${error.message}`,
            text: null
        };
    }
}

/**
 * Extract text from a plain text file
 * @param {Buffer|string} input - File buffer or path
 * @param {string} encoding - Text encoding (default: utf-8)
 * @returns {Promise<object>}
 */
async function extractTextFromTXT(input, encoding = 'utf-8') {
    try {
        let text;

        if (Buffer.isBuffer(input)) {
            text = input.toString(encoding);
        } else if (typeof input === 'string') {
            text = await fs.readFile(input, encoding);
        } else {
            throw new Error('Input must be a Buffer or file path string');
        }

        return {
            success: true,
            text,
            encoding
        };
    } catch (error) {
        return {
            success: false,
            error: `Failed to read text file: ${error.message}`,
            text: null
        };
    }
}

/**
 * Extract text from any supported file type
 * @param {Buffer|string} input - File buffer or path
 * @param {string} mimeType - File MIME type
 * @returns {Promise<object>}
 */
async function extractText(input, mimeType) {
    switch (mimeType) {
        case 'application/pdf':
            return extractTextFromPDF(input);

        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'application/msword':
            return extractTextFromDOCX(input);

        case 'text/plain':
            return extractTextFromTXT(input);

        default:
            return {
                success: false,
                error: `Unsupported file type: ${mimeType}`,
                text: null
            };
    }
}

/**
 * Get file type from extension
 * @param {string} filename - Filename with extension
 * @returns {string} - MIME type
 */
function getMimeTypeFromExtension(filename) {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.doc': 'application/msword',
        '.txt': 'text/plain'
    };
    return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Truncate text to a maximum length while preserving word boundaries
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string}
 */
function truncateText(text, maxLength = 50000) {
    if (!text || text.length <= maxLength) return text;

    // Find last space before maxLength
    const truncated = text.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');

    if (lastSpace > maxLength * 0.8) {
        return truncated.substring(0, lastSpace) + '...';
    }

    return truncated + '...';
}

/**
 * Clean extracted text (remove excessive whitespace, etc.)
 * @param {string} text - Raw extracted text
 * @returns {string}
 */
function cleanText(text) {
    if (!text) return '';

    return text
        .replace(/\r\n/g, '\n')           // Normalize line endings
        .replace(/\n{3,}/g, '\n\n')       // Max 2 consecutive newlines
        .replace(/[ \t]{2,}/g, ' ')       // Max 1 consecutive space
        .replace(/^\s+|\s+$/gm, '')       // Trim each line
        .trim();
}

module.exports = {
    extractTextFromPDF,
    extractTextFromDOCX,
    extractTextFromTXT,
    extractText,
    getMimeTypeFromExtension,
    truncateText,
    cleanText
};
