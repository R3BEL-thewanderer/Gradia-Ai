/**
 * GRADIA - JWT Utility Functions
 * 
 * Token generation, verification, and management
 */

const jwt = require('jsonwebtoken');

// Token expiration times
const TOKEN_EXPIRY = {
    ACCESS: process.env.JWT_EXPIRES_IN || '7d',
    REFRESH: '30d',
    RESET_PASSWORD: '1h',
    EMAIL_VERIFICATION: '24h'
};

/**
 * Generate access token for user
 * @param {object} user - User object
 * @returns {string} - JWT token
 */
const generateAccessToken = (user) => {
    const payload = {
        userId: user._id,
        email: user.email,
        plan: user.subscription?.plan || 'free',
        type: 'access'
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: TOKEN_EXPIRY.ACCESS
    });
};

/**
 * Generate refresh token for user
 * @param {object} user - User object
 * @returns {string} - JWT refresh token
 */
const generateRefreshToken = (user) => {
    const payload = {
        userId: user._id,
        type: 'refresh'
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: TOKEN_EXPIRY.REFRESH
    });
};

/**
 * Generate password reset token
 * @param {object} user - User object
 * @returns {string} - JWT token
 */
const generateResetToken = (user) => {
    const payload = {
        userId: user._id,
        email: user.email,
        type: 'reset_password'
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: TOKEN_EXPIRY.RESET_PASSWORD
    });
};

/**
 * Generate email verification token
 * @param {object} user - User object
 * @returns {string} - JWT token
 */
const generateEmailVerificationToken = (user) => {
    const payload = {
        userId: user._id,
        email: user.email,
        type: 'email_verification'
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: TOKEN_EXPIRY.EMAIL_VERIFICATION
    });
};

/**
 * Verify and decode a token
 * @param {string} token - JWT token
 * @returns {object} - Decoded payload or throws error
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            error.message = 'Token has expired';
        } else if (error.name === 'JsonWebTokenError') {
            error.message = 'Invalid token';
        }
        throw error;
    }
};

/**
 * Verify token and check its type
 * @param {string} token - JWT token
 * @param {string} expectedType - Expected token type
 * @returns {object} - Decoded payload
 */
const verifyTokenType = (token, expectedType) => {
    const decoded = verifyToken(token);

    if (decoded.type !== expectedType) {
        throw new Error(`Invalid token type. Expected ${expectedType}`);
    }

    return decoded;
};

/**
 * Decode token without verification (for debugging)
 * @param {string} token - JWT token
 * @returns {object|null} - Decoded payload or null
 */
const decodeToken = (token) => {
    try {
        return jwt.decode(token);
    } catch {
        return null;
    }
};

/**
 * Get token expiry time
 * @param {string} token - JWT token
 * @returns {Date|null} - Expiry date or null
 */
const getTokenExpiry = (token) => {
    const decoded = decodeToken(token);
    if (decoded && decoded.exp) {
        return new Date(decoded.exp * 1000);
    }
    return null;
};

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean}
 */
const isTokenExpired = (token) => {
    const expiry = getTokenExpiry(token);
    if (!expiry) return true;
    return expiry < new Date();
};

/**
 * Generate both access and refresh tokens
 * @param {object} user - User object
 * @returns {object} - { accessToken, refreshToken }
 */
const generateTokenPair = (user) => {
    return {
        accessToken: generateAccessToken(user),
        refreshToken: generateRefreshToken(user)
    };
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    generateResetToken,
    generateEmailVerificationToken,
    verifyToken,
    verifyTokenType,
    decodeToken,
    getTokenExpiry,
    isTokenExpired,
    generateTokenPair,
    TOKEN_EXPIRY
};
