/**
 * GRADIA - User Controller
 * 
 * Handles user-specific operations like subscription status,
 * usage limits, and user data
 */

const User = require('../models/User');
const { getRemainingUsage, LIMITS } = require('../middleware/rateLimiter');

/**
 * Get user's subscription details
 * GET /api/users/subscription
 */
const getSubscription = async (req, res, next) => {
    try {
        const user = req.user;

        res.json({
            success: true,
            data: {
                subscription: {
                    plan: user.subscription.plan,
                    status: user.subscription.status,
                    startDate: user.subscription.startDate,
                    endDate: user.subscription.endDate,
                    autoRenew: user.subscription.autoRenew
                },
                verification: {
                    isVerified: user.verification.isVerified,
                    expiryDate: user.verification.expiryDate
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user's AI usage and remaining limits
 * GET /api/users/usage
 */
const getUsage = async (req, res, next) => {
    try {
        const user = req.user;

        // Get remaining usage for each feature
        const usage = {
            chat: getRemainingUsage(user, 'chat'),
            flashcards: getRemainingUsage(user, 'flashcards'),
            quizzes: getRemainingUsage(user, 'quizzes'),
            mindmaps: getRemainingUsage(user, 'mindmaps')
        };

        res.json({
            success: true,
            data: {
                plan: user.subscription.plan,
                usage
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user's study statistics
 * GET /api/users/stats
 */
const getStats = async (req, res, next) => {
    try {
        const user = req.user;

        res.json({
            success: true,
            data: {
                stats: user.stats,
                memberSince: user.createdAt,
                lastLogin: user.lastLoginAt
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all plan limits for comparison
 * GET /api/users/plans
 */
const getPlans = async (req, res) => {
    const plans = [
        {
            id: 'free',
            name: 'Free',
            price: 0,
            priceDisplay: '₹0',
            features: [
                '10 AI Chat messages/day',
                '2 Flashcard generations/week',
                '1 Mind Map/week',
                'Basic weekly report',
                '5GB storage'
            ],
            limits: LIMITS.free
        },
        {
            id: 'pro',
            name: 'Pro',
            price: 249,
            priceDisplay: '₹249/month',
            popular: false,
            features: [
                '50 AI Chat messages/day',
                '5 Flashcard generations/day',
                '3 Quiz generations/day',
                '2 Mind Maps/day',
                'AI-powered weekly reports',
                '10GB storage',
                'Priority support'
            ],
            limits: LIMITS.pro
        },
        {
            id: 'student',
            name: 'Student',
            price: 399,
            priceDisplay: '₹399/month',
            popular: true,
            badge: 'Best Value',
            requiresVerification: true,
            features: [
                '150 AI Chat messages/day',
                '15 Flashcard generations/day',
                '8 Quiz generations/day',
                '5 Mind Maps/day',
                'Advanced AI reports',
                '25GB storage',
                'Priority support',
                'Student verification required'
            ],
            limits: LIMITS.student
        },
        {
            id: 'elite',
            name: 'Elite',
            price: 499,
            priceDisplay: '₹499/month',
            popular: false,
            features: [
                '150 AI Chat messages/day',
                '15 Flashcard generations/day',
                '8 Quiz generations/day',
                '5 Mind Maps/day',
                'Advanced AI reports',
                '50GB storage',
                '24/7 Priority support',
                'Early access to new features'
            ],
            limits: LIMITS.elite
        }
    ];

    res.json({
        success: true,
        data: { plans }
    });
};

/**
 * Update user settings
 * PUT /api/users/settings
 */
const updateSettings = async (req, res, next) => {
    try {
        const { weeklyGoalHours, notifications, theme } = req.body;
        const user = req.user;

        // Update settings (add settings field to User model if not exists)
        // For now, we'll update what we have

        await user.save();

        res.json({
            success: true,
            message: 'Settings updated successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete user account
 * DELETE /api/users/account
 */
const deleteAccount = async (req, res, next) => {
    try {
        const { password, confirmation } = req.body;
        const user = await User.findById(req.user._id).select('+password');

        // Require confirmation text
        if (confirmation !== 'DELETE MY ACCOUNT') {
            return res.status(400).json({
                success: false,
                error: 'Please type "DELETE MY ACCOUNT" to confirm',
                code: 'CONFIRMATION_REQUIRED'
            });
        }

        // If user has password, verify it
        if (user.password) {
            const isMatch = await user.comparePassword(password);
            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid password',
                    code: 'INVALID_PASSWORD'
                });
            }
        }

        // Delete user and related data
        // TODO: Delete courses, flashcards, quizzes, etc.
        await User.findByIdAndDelete(req.user._id);

        res.json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Export user data (GDPR compliance)
 * GET /api/users/export
 */
const exportData = async (req, res, next) => {
    try {
        const user = req.user;

        // Compile user data
        const exportData = {
            profile: user.toPublicJSON(),
            subscription: user.subscription,
            stats: user.stats,
            aiUsage: user.aiUsage,
            exportedAt: new Date().toISOString()
        };

        // TODO: Include courses, flashcards, quizzes, etc.

        res.json({
            success: true,
            data: exportData
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSubscription,
    getUsage,
    getStats,
    getPlans,
    updateSettings,
    deleteAccount,
    exportData
};
