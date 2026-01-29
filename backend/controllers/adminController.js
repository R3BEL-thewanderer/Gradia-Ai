/**
 * GRADIA - Admin Controller
 * 
 * Platform administration and monitoring
 * Stats, user management, and revenue analytics
 */

const User = require('../models/User');
const Payment = require('../models/Payment');
const Verification = require('../models/Verification');
const Course = require('../models/Course');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const Conversation = require('../models/Conversation');

// ==========================================
// PLATFORM STATISTICS
// ==========================================

/**
 * Get platform-wide statistics
 * GET /api/admin/stats
 */
const getPlatformStats = async (req, res, next) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const thisWeek = new Date();
        thisWeek.setDate(thisWeek.getDate() - 7);

        const thisMonth = new Date();
        thisMonth.setDate(1);
        thisMonth.setHours(0, 0, 0, 0);

        // Parallel queries for platform stats
        const [
            totalUsers,
            newUsersToday,
            newUsersWeek,
            newUsersMonth,
            activeSubscriptions,
            subscriptionBreakdown,
            verificationStats,
            contentStats
        ] = await Promise.all([
            // Total users
            User.countDocuments(),

            // New users today
            User.countDocuments({ createdAt: { $gte: today } }),

            // New users this week
            User.countDocuments({ createdAt: { $gte: thisWeek } }),

            // New users this month
            User.countDocuments({ createdAt: { $gte: thisMonth } }),

            // Active subscriptions (paid plans)
            User.countDocuments({
                'subscription.plan': { $in: ['pro', 'student', 'elite'] },
                'subscription.status': 'active'
            }),

            // Subscription breakdown
            User.aggregate([
                {
                    $group: {
                        _id: '$subscription.plan',
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Verification stats
            Verification.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Content stats
            Promise.all([
                Course.countDocuments(),
                Flashcard.countDocuments(),
                Quiz.countDocuments(),
                Conversation.countDocuments()
            ])
        ]);

        // Parse subscription breakdown
        const plans = { free: 0, pro: 0, student: 0, elite: 0 };
        subscriptionBreakdown.forEach(s => {
            if (plans.hasOwnProperty(s._id)) {
                plans[s._id] = s.count;
            }
        });

        // Parse verification stats
        const verifications = { pending: 0, approved: 0, rejected: 0 };
        verificationStats.forEach(v => {
            if (verifications.hasOwnProperty(v._id)) {
                verifications[v._id] = v.count;
            }
        });

        res.json({
            success: true,
            data: {
                users: {
                    total: totalUsers,
                    newToday: newUsersToday,
                    newThisWeek: newUsersWeek,
                    newThisMonth: newUsersMonth,
                    activeSubscriptions
                },
                subscriptions: plans,
                verifications,
                content: {
                    courses: contentStats[0],
                    flashcards: contentStats[1],
                    quizzes: contentStats[2],
                    conversations: contentStats[3]
                },
                generatedAt: new Date().toISOString()
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user list with filters
 * GET /api/admin/users
 */
const getUserList = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 20,
            search,
            plan,
            status,
            verified,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build query
        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        if (plan) {
            query['subscription.plan'] = plan;
        }

        if (status) {
            query['subscription.status'] = status;
        }

        if (verified === 'true') {
            query.isStudentVerified = true;
        } else if (verified === 'false') {
            query.isStudentVerified = { $ne: true };
        }

        // Sort
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [users, total] = await Promise.all([
            User.find(query)
                .select('name email subscription verification isStudentVerified role createdAt lastLoginAt')
                .sort(sort)
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            User.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: {
                users: users.map(u => ({
                    id: u._id,
                    name: u.name,
                    email: u.email,
                    plan: u.subscription?.plan || 'free',
                    status: u.subscription?.status || 'active',
                    isVerified: u.isStudentVerified || false,
                    role: u.role || 'user',
                    createdAt: u.createdAt,
                    lastLogin: u.lastLoginAt
                })),
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get specific user details
 * GET /api/admin/users/:userId
 */
const getUserDetails = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId)
            .select('-password')
            .lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                code: 'NOT_FOUND'
            });
        }

        // Get user's activity stats
        const [payments, flashcards, quizzes, conversations] = await Promise.all([
            Payment.find({ userId }).select('amount status plan createdAt').sort({ createdAt: -1 }).limit(10),
            Flashcard.countDocuments({ userId }),
            Quiz.countDocuments({ userId }),
            Conversation.countDocuments({ userId })
        ]);

        res.json({
            success: true,
            data: {
                user,
                activity: {
                    flashcards,
                    quizzes,
                    conversations
                },
                recentPayments: payments
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user (admin action)
 * PUT /api/admin/users/:userId
 */
const updateUser = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { plan, status, role, isStudentVerified } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                code: 'NOT_FOUND'
            });
        }

        // Update fields
        if (plan) {
            user.subscription.plan = plan;
        }
        if (status) {
            user.subscription.status = status;
        }
        if (role && ['user', 'admin', 'superAdmin'].includes(role)) {
            // Only super admin can change roles
            if (req.user.role !== 'superAdmin') {
                return res.status(403).json({
                    success: false,
                    error: 'Only super admin can change user roles',
                    code: 'FORBIDDEN'
                });
            }
            user.role = role;
        }
        if (isStudentVerified !== undefined) {
            user.isStudentVerified = isStudentVerified;
        }

        await user.save();

        res.json({
            success: true,
            message: 'User updated successfully',
            data: {
                userId: user._id,
                plan: user.subscription.plan,
                status: user.subscription.status,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// REVENUE STATISTICS
// ==========================================

/**
 * Get revenue statistics
 * GET /api/admin/revenue
 */
const getRevenueStats = async (req, res, next) => {
    try {
        const { period = '30d' } = req.query;
        const days = parseInt(period) || 30;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);

        // Revenue aggregation
        const [
            totalRevenue,
            periodRevenue,
            revenueByPlan,
            dailyRevenue,
            recentPayments
        ] = await Promise.all([
            // All-time revenue
            Payment.aggregate([
                { $match: { status: 'completed' } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]),

            // Period revenue
            Payment.aggregate([
                { $match: { status: 'completed', completedAt: { $gte: startDate } } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]),

            // Revenue by plan
            Payment.aggregate([
                { $match: { status: 'completed', completedAt: { $gte: startDate } } },
                {
                    $group: {
                        _id: '$plan',
                        total: { $sum: '$amount' },
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Daily revenue for chart
            Payment.aggregate([
                { $match: { status: 'completed', completedAt: { $gte: startDate } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
                        total: { $sum: '$amount' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Recent payments
            Payment.find({ status: 'completed' })
                .populate('userId', 'name email')
                .sort({ completedAt: -1 })
                .limit(20)
                .lean()
        ]);

        // Parse results
        const planRevenue = {};
        revenueByPlan.forEach(p => {
            planRevenue[p._id] = {
                total: p.total / 100, // Convert paise to rupees
                count: p.count
            };
        });

        res.json({
            success: true,
            data: {
                period: `${days} days`,
                allTime: {
                    total: (totalRevenue[0]?.total || 0) / 100,
                    formatted: `₹${((totalRevenue[0]?.total || 0) / 100).toLocaleString('en-IN')}`
                },
                periodTotal: {
                    total: (periodRevenue[0]?.total || 0) / 100,
                    formatted: `₹${((periodRevenue[0]?.total || 0) / 100).toLocaleString('en-IN')}`
                },
                byPlan: planRevenue,
                dailyData: dailyRevenue.map(d => ({
                    date: d._id,
                    revenue: d.total / 100,
                    transactions: d.count
                })),
                recentPayments: recentPayments.map(p => ({
                    id: p._id,
                    user: p.userId ? { name: p.userId.name, email: p.userId.email } : null,
                    plan: p.plan,
                    amount: p.amount / 100,
                    date: p.completedAt
                }))
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get system health and metrics
 * GET /api/admin/health
 */
const getSystemHealth = async (req, res, next) => {
    try {
        const mongoose = require('mongoose');

        res.json({
            success: true,
            data: {
                status: 'healthy',
                database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                nodeVersion: process.version,
                environment: process.env.NODE_ENV || 'development',
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPlatformStats,
    getUserList,
    getUserDetails,
    updateUser,
    getRevenueStats,
    getSystemHealth
};
