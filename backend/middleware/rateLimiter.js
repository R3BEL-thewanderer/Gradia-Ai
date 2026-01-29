/**
 * GRADIA - Rate Limiter Middleware
 * 
 * Subscription-based rate limiting for AI features
 * 
 * Rate Limits (per day unless noted):
 * - Free: 10 chat, 2 flashcards/week, 0 quiz, 1 mindmap/week
 * - Pro (₹249): 50 chat, 5 flashcards, 3 quiz, 2 mindmap
 * - Student (₹399): 150 chat, 15 flashcards, 8 quiz, 5 mindmap
 * - Elite (₹499): 150 chat, 15 flashcards, 8 quiz, 5 mindmap
 */

const User = require('../models/User');

// ==========================================
// RATE LIMITS BY PLAN
// ==========================================
const LIMITS = {
    free: {
        chat: { daily: 10 },
        flashcards: { daily: 0, weekly: 2 },  // 2 per week
        quizzes: { daily: 0 },                 // Not available
        mindmaps: { daily: 0, weekly: 1 }      // 1 per week
    },
    pro: {
        chat: { daily: 50 },
        flashcards: { daily: 5, weekly: 35 },
        quizzes: { daily: 3 },
        mindmaps: { daily: 2, weekly: 14 }
    },
    student: {
        chat: { daily: 150 },
        flashcards: { daily: 15, weekly: 105 },
        quizzes: { daily: 8 },
        mindmaps: { daily: 5, weekly: 35 }
    },
    elite: {
        chat: { daily: 150 },
        flashcards: { daily: 15, weekly: 105 },
        quizzes: { daily: 8 },
        mindmaps: { daily: 5, weekly: 35 }
    }
};

// Feature names for display
const FEATURE_NAMES = {
    chat: 'AI Chat messages',
    flashcards: 'Flashcard generations',
    quizzes: 'Quiz generations',
    mindmaps: 'Mind Map generations'
};

/**
 * Check and update usage limits
 * @param {string} feature - Feature name (chat, flashcards, quizzes, mindmaps)
 * @returns {function} - Express middleware
 */
const checkUsageLimit = (feature) => {
    return async (req, res, next) => {
        try {
            const user = req.user;
            const plan = user.subscription.plan;
            const limits = LIMITS[plan] || LIMITS.free;
            const featureLimits = limits[feature];

            // Check if feature is available for this plan
            if (!featureLimits || (featureLimits.daily === 0 && (!featureLimits.weekly || featureLimits.weekly === 0))) {
                return res.status(403).json({
                    success: false,
                    error: `${FEATURE_NAMES[feature]} are not available on the Free plan.`,
                    code: 'FEATURE_NOT_AVAILABLE',
                    currentPlan: plan,
                    upgradeUrl: '/pricing',
                    upgradeMessage: 'Upgrade to Pro, Student, or Elite to access this feature.'
                });
            }

            // Get current usage
            const usage = user.aiUsage[feature];
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

            // Check if daily reset is needed
            if (usage.resetDate < today) {
                usage.daily = 0;
                usage.resetDate = today;
            }

            // Check weekly reset for features with weekly limits
            if (featureLimits.weekly) {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                if (!usage.weeklyResetDate || usage.weeklyResetDate < weekAgo) {
                    usage.weekly = 0;
                    usage.weeklyResetDate = now;
                }
            }

            // Check daily limit
            if (featureLimits.daily > 0 && usage.daily >= featureLimits.daily) {
                return res.status(429).json({
                    success: false,
                    error: `Daily limit reached for ${FEATURE_NAMES[feature]}.`,
                    code: 'DAILY_LIMIT_EXCEEDED',
                    currentUsage: usage.daily,
                    limit: featureLimits.daily,
                    resetsAt: getNextMidnight(),
                    upgradeUrl: '/pricing',
                    upgradeMessage: getUpgradeMessage(plan, feature)
                });
            }

            // Check weekly limit (for free tier)
            if (featureLimits.weekly && featureLimits.daily === 0) {
                if (usage.weekly >= featureLimits.weekly) {
                    return res.status(429).json({
                        success: false,
                        error: `Weekly limit reached for ${FEATURE_NAMES[feature]}.`,
                        code: 'WEEKLY_LIMIT_EXCEEDED',
                        currentUsage: usage.weekly,
                        limit: featureLimits.weekly,
                        resetsAt: getNextWeeklyReset(usage.weeklyResetDate),
                        upgradeUrl: '/pricing',
                        upgradeMessage: getUpgradeMessage(plan, feature)
                    });
                }
            }

            // Attach limit info to request for later use
            req.usageLimits = {
                feature,
                plan,
                limits: featureLimits,
                currentDaily: usage.daily,
                currentWeekly: usage.weekly || 0
            };

            next();
        } catch (error) {
            console.error('Rate Limiter Error:', error);
            // Don't block the request if rate limiting fails
            next();
        }
    };
};

/**
 * Update usage counter after successful request
 * Call this in your route handler after the AI operation succeeds
 * 
 * @param {string} userId - User ID
 * @param {string} feature - Feature name
 * @param {number} count - Count to add (default 1)
 */
const updateUsage = async (userId, feature, count = 1) => {
    try {
        const updatePath = `aiUsage.${feature}`;

        await User.findByIdAndUpdate(userId, {
            $inc: {
                [`${updatePath}.daily`]: count,
                [`${updatePath}.weekly`]: count
            }
        });
    } catch (error) {
        console.error('Usage Update Error:', error);
    }
};

/**
 * Get remaining usage for a user
 * @param {object} user - User object
 * @param {string} feature - Feature name
 * @returns {object} - Remaining usage info
 */
const getRemainingUsage = (user, feature) => {
    const plan = user.subscription.plan;
    const limits = LIMITS[plan] || LIMITS.free;
    const featureLimits = limits[feature];
    const usage = user.aiUsage[feature];

    if (!featureLimits) {
        return { available: false, remaining: 0 };
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Check if counters need reset
    let dailyUsage = usage.daily;
    let weeklyUsage = usage.weekly || 0;

    if (usage.resetDate < today) {
        dailyUsage = 0;
    }

    if (featureLimits.weekly) {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (!usage.weeklyResetDate || usage.weeklyResetDate < weekAgo) {
            weeklyUsage = 0;
        }
    }

    // Calculate remaining
    let remaining;
    let limit;

    if (featureLimits.daily > 0) {
        remaining = Math.max(0, featureLimits.daily - dailyUsage);
        limit = featureLimits.daily;
    } else if (featureLimits.weekly) {
        remaining = Math.max(0, featureLimits.weekly - weeklyUsage);
        limit = featureLimits.weekly;
    } else {
        remaining = 0;
        limit = 0;
    }

    return {
        available: remaining > 0,
        remaining,
        used: featureLimits.daily > 0 ? dailyUsage : weeklyUsage,
        limit,
        period: featureLimits.daily > 0 ? 'daily' : 'weekly',
        plan
    };
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Get next midnight (IST)
 */
function getNextMidnight() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow.toISOString();
}

/**
 * Get next weekly reset date
 */
function getNextWeeklyReset(lastReset) {
    if (!lastReset) {
        return getNextMidnight();
    }
    const nextReset = new Date(lastReset);
    nextReset.setDate(nextReset.getDate() + 7);
    return nextReset.toISOString();
}

/**
 * Get upgrade message based on plan and feature
 */
function getUpgradeMessage(currentPlan, feature) {
    if (currentPlan === 'free') {
        return 'Upgrade to Pro (₹249/mo) for higher limits or Student (₹399/mo) for maximum access.';
    }
    if (currentPlan === 'pro') {
        return 'Upgrade to Student (₹399/mo) or Elite (₹499/mo) for 3x higher limits.';
    }
    return 'You have reached your plan limits. Try again tomorrow.';
}

module.exports = {
    checkUsageLimit,
    updateUsage,
    getRemainingUsage,
    LIMITS,
    FEATURE_NAMES
};
