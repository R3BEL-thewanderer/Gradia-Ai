/**
 * GRADIA - JWT Authentication Middleware
 * 
 * Verifies JWT tokens and attaches user to request
 * Used for protecting routes that require authentication
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to authenticate JWT token
 * Extracts token from Authorization header, verifies it,
 * and attaches the user object to the request
 */
const authenticateToken = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                error: 'Access denied. No token provided.',
                code: 'NO_TOKEN'
            });
        }

        // Check for Bearer format
        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Invalid token format. Use Bearer token.',
                code: 'INVALID_TOKEN_FORMAT'
            });
        }

        // Extract token
        const token = authHeader.substring(7); // Remove 'Bearer '

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'User not found. Token may be invalid.',
                code: 'USER_NOT_FOUND'
            });
        }

        // Check subscription status
        if (user.subscription.endDate && new Date() > user.subscription.endDate) {
            // Subscription expired - downgrade to free
            if (user.subscription.plan !== 'free') {
                user.subscription.plan = 'free';
                user.subscription.status = 'expired';
                await user.save();
            }
        }

        // Reset usage counters if needed
        user.resetUsageIfNeeded();
        await user.save();

        // Attach user to request
        req.user = user;
        req.token = token;

        next();
    } catch (error) {
        // Handle specific JWT errors
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                error: 'Token expired. Please login again.',
                code: 'TOKEN_EXPIRED'
            });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                error: 'Invalid token.',
                code: 'INVALID_TOKEN'
            });
        }

        console.error('Auth Middleware Error:', error.message);
        return res.status(500).json({
            success: false,
            error: 'Authentication failed.',
            code: 'AUTH_ERROR'
        });
    }
};

/**
 * Optional authentication - doesn't fail if no token
 * Useful for routes that behave differently for authenticated users
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            req.user = null;
            return next();
        }

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        req.user = user || null;
        req.token = token;

        next();
    } catch (error) {
        // Token invalid but that's okay for optional auth
        req.user = null;
        next();
    }
};

/**
 * Check if user has completed onboarding
 * Reject requests from users who haven't completed onboarding
 */
const requireOnboarding = async (req, res, next) => {
    if (!req.user.onboardingCompleted) {
        return res.status(403).json({
            success: false,
            error: 'Please complete onboarding first.',
            code: 'ONBOARDING_REQUIRED',
            redirectTo: '/onboarding'
        });
    }
    next();
};

/**
 * Check if user has a specific subscription plan
 * @param {array} allowedPlans - Array of allowed plan names
 */
const requirePlan = (allowedPlans) => {
    return (req, res, next) => {
        if (!allowedPlans.includes(req.user.subscription.plan)) {
            return res.status(403).json({
                success: false,
                error: `This feature requires ${allowedPlans.join(' or ')} plan.`,
                code: 'PLAN_REQUIRED',
                currentPlan: req.user.subscription.plan,
                requiredPlans: allowedPlans,
                upgradeUrl: '/pricing'
            });
        }
        next();
    };
};

/**
 * Check if user's subscription is active (not expired)
 */
const requireActiveSubscription = (req, res, next) => {
    if (!req.user.hasActiveSubscription()) {
        return res.status(403).json({
            success: false,
            error: 'Your subscription has expired. Please renew to continue.',
            code: 'SUBSCRIPTION_EXPIRED',
            renewUrl: '/pricing'
        });
    }
    next();
};

/**
 * Check if user is a verified student
 */
const requireStudentVerification = (req, res, next) => {
    if (!req.user.verification.isVerified) {
        return res.status(403).json({
            success: false,
            error: 'Student verification required for this plan.',
            code: 'VERIFICATION_REQUIRED',
            verificationUrl: '/verification'
        });
    }

    // Check if verification has expired
    if (req.user.verification.expiryDate && new Date() > req.user.verification.expiryDate) {
        return res.status(403).json({
            success: false,
            error: 'Your student verification has expired. Please re-verify.',
            code: 'VERIFICATION_EXPIRED',
            verificationUrl: '/verification'
        });
    }

    next();
};

/**
 * Require user to have an active plan (not free)
 * Used for premium features
 */
const requireActivePlan = (allowedPlans = ['pro', 'student', 'elite']) => {
    return (req, res, next) => {
        const userPlan = req.user.subscription?.plan || 'free';
        console.log(`🔐 [Auth] Checking plan - User: ${req.user.email}, Plan: ${userPlan}, Allowed: ${allowedPlans.join(',')}`);
        if (!allowedPlans.includes(userPlan)) {
            console.log(`🔐 [Auth] Plan check FAILED - ${userPlan} not in [${allowedPlans.join(',')}]`);
            return res.status(403).json({
                success: false,
                error: 'This feature requires a premium plan.',
                code: 'PLAN_REQUIRED',
                currentPlan: userPlan,
                requiredPlans: allowedPlans,
                upgradeUrl: '/pricing'
            });
        }
        console.log(`🔐 [Auth] Plan check PASSED`);
        next();
    };
};

/**
 * Check if user is an admin
 * Verifies admin role from user record
 */
const requireAdmin = (req, res, next) => {
    if (!req.user.role || !['admin', 'superAdmin'].includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            error: 'Admin access required.',
            code: 'ADMIN_REQUIRED'
        });
    }
    next();
};

/**
 * Check if user is a super admin
 * Only super admins can access certain sensitive operations
 */
const requireSuperAdmin = (req, res, next) => {
    if (req.user.role !== 'superAdmin') {
        return res.status(403).json({
            success: false,
            error: 'Super admin access required.',
            code: 'SUPER_ADMIN_REQUIRED'
        });
    }
    next();
};

module.exports = {
    authenticateToken,
    optionalAuth,
    requireOnboarding,
    requirePlan,
    requireActivePlan,
    requireActiveSubscription,
    requireStudentVerification,
    requireAdmin,
    requireSuperAdmin
};
