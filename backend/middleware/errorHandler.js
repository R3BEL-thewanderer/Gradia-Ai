/**
 * GRADIA - Global Error Handler Middleware
 * 
 * Centralized error handling for consistent API responses
 * Handles validation errors, database errors, and unexpected errors
 */

/**
 * Custom API Error class
 */
class APIError extends Error {
    constructor(message, statusCode, code = 'ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Not Found Error (404)
 */
class NotFoundError extends APIError {
    constructor(message = 'Resource not found') {
        super(message, 404, 'NOT_FOUND');
    }
}

/**
 * Validation Error (400)
 */
class ValidationError extends APIError {
    constructor(message = 'Validation failed', errors = []) {
        super(message, 400, 'VALIDATION_ERROR');
        this.errors = errors;
    }
}

/**
 * Authentication Error (401)
 */
class AuthError extends APIError {
    constructor(message = 'Authentication required') {
        super(message, 401, 'AUTH_ERROR');
    }
}

/**
 * Forbidden Error (403)
 */
class ForbiddenError extends APIError {
    constructor(message = 'Access denied') {
        super(message, 403, 'FORBIDDEN');
    }
}

/**
 * Rate Limit Error (429)
 */
class RateLimitError extends APIError {
    constructor(message = 'Too many requests') {
        super(message, 429, 'RATE_LIMIT');
    }
}

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
    // Default error values
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let code = err.code || 'SERVER_ERROR';
    let errors = err.errors || [];

    // Log error for debugging
    if (process.env.NODE_ENV === 'development') {
        console.error('═══════════════════════════════════════════');
        console.error('ERROR:', message);
        console.error('CODE:', code);
        console.error('STATUS:', statusCode);
        console.error('STACK:', err.stack);
        console.error('═══════════════════════════════════════════');
    } else {
        // Production - log less detail
        console.error(`[ERROR] ${code}: ${message}`);
    }

    // Handle specific error types

    // Mongoose Validation Error
    if (err.name === 'ValidationError' && err.errors) {
        statusCode = 400;
        code = 'VALIDATION_ERROR';
        message = 'Validation failed';
        errors = Object.keys(err.errors).map(field => ({
            field,
            message: err.errors[field].message
        }));
    }

    // Mongoose Cast Error (Invalid ObjectId)
    if (err.name === 'CastError') {
        statusCode = 400;
        code = 'INVALID_ID';
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // Mongoose Duplicate Key Error
    if (err.code === 11000) {
        statusCode = 400;
        code = 'DUPLICATE_ERROR';
        const field = Object.keys(err.keyValue)[0];
        message = `${field} already exists`;
    }

    // JWT Errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        code = 'INVALID_TOKEN';
        message = 'Invalid token';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        code = 'TOKEN_EXPIRED';
        message = 'Token expired';
    }

    // Multer File Upload Errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        statusCode = 400;
        code = 'FILE_TOO_LARGE';
        message = 'File size exceeds the maximum allowed limit';
    }

    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        statusCode = 400;
        code = 'UNEXPECTED_FILE';
        message = 'Unexpected file field';
    }

    // Express Validator Errors
    if (Array.isArray(err) && err[0]?.msg) {
        statusCode = 400;
        code = 'VALIDATION_ERROR';
        message = 'Validation failed';
        errors = err.map(e => ({
            field: e.path || e.param,
            message: e.msg
        }));
    }

    // Axios Errors (from Vertex AI calls)
    if (err.isAxiosError) {
        if (err.response) {
            statusCode = err.response.status || 500;
            message = err.response.data?.error?.message || 'External API error';
            code = 'EXTERNAL_API_ERROR';
        } else if (err.code === 'ECONNABORTED') {
            statusCode = 504;
            message = 'Request timeout';
            code = 'TIMEOUT';
        } else {
            statusCode = 503;
            message = 'External service unavailable';
            code = 'SERVICE_UNAVAILABLE';
        }
    }

    // Build response object
    const response = {
        success: false,
        error: message,
        code
    };

    // Add validation errors if present
    if (errors.length > 0) {
        response.errors = errors;
    }

    // Add stack trace in development
    if (process.env.NODE_ENV === 'development') {
        response.stack = err.stack;
    }

    // Add helpful hints for common errors
    if (code === 'AUTH_ERROR' || code === 'INVALID_TOKEN') {
        response.hint = 'Please ensure you are logged in and your token is valid';
    }

    if (code === 'RATE_LIMIT') {
        response.hint = 'You have exceeded your usage limits. Please try again later or upgrade your plan.';
        response.upgradeUrl = '/pricing';
    }

    if (code === 'VALIDATION_ERROR') {
        response.hint = 'Please check your input and try again';
    }

    // Send response
    res.status(statusCode).json(response);
};

/**
 * Async handler wrapper to catch errors in async route handlers
 * @param {function} fn - Async route handler function
 * @returns {function} - Wrapped function
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Handle 404 - Route Not Found
 */
const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        error: `Route ${req.method} ${req.originalUrl} not found`,
        code: 'NOT_FOUND'
    });
};

module.exports = errorHandler;
module.exports.APIError = APIError;
module.exports.NotFoundError = NotFoundError;
module.exports.ValidationError = ValidationError;
module.exports.AuthError = AuthError;
module.exports.ForbiddenError = ForbiddenError;
module.exports.RateLimitError = RateLimitError;
module.exports.asyncHandler = asyncHandler;
module.exports.notFoundHandler = notFoundHandler;
