/**
 * GRADIA - Analytics Controller
 * 
 * User study analytics and progress tracking
 * Calculates insights from existing database records
 */

const Course = require('../models/Course');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const Task = require('../models/Task');
const Conversation = require('../models/Conversation');

// ==========================================
// USER STATISTICS
// ==========================================

/**
 * Get comprehensive user statistics
 * GET /api/analytics/stats
 */
const getUserStats = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { period = '30d' } = req.query;

        // Calculate date range
        const periodDays = parseInt(period) || 30;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - periodDays);

        // Parallel queries for efficiency
        const [
            courseCount,
            flashcardStats,
            quizStats,
            taskStats,
            chatCount
        ] = await Promise.all([
            // Courses
            Course.countDocuments({ userId }),

            // Flashcard stats
            Flashcard.aggregate([
                { $match: { userId } },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        mastered: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'mastered'] }, 1, 0] } },
                        reviewing: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'reviewing'] }, 1, 0] } },
                        learning: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'learning'] }, 1, 0] } },
                        totalReviews: { $sum: '$reviewCount' }
                    }
                }
            ]),

            // Quiz stats
            Quiz.aggregate([
                { $match: { userId } },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
                        avgScore: { $avg: '$results.percentage' },
                        totalQuestions: { $sum: { $size: '$questions' } }
                    }
                }
            ]),

            // Task stats
            Task.aggregate([
                { $match: { userId } },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
                        pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } }
                    }
                }
            ]),

            // Chat count
            Conversation.countDocuments({ userId })
        ]);

        // Parse results
        const fc = flashcardStats[0] || { total: 0, mastered: 0, reviewing: 0, learning: 0, totalReviews: 0 };
        const qz = quizStats[0] || { total: 0, completed: 0, avgScore: 0, totalQuestions: 0 };
        const tk = taskStats[0] || { total: 0, completed: 0, pending: 0 };

        res.json({
            success: true,
            data: {
                period: `${periodDays} days`,
                overview: {
                    courses: courseCount,
                    flashcards: fc.total,
                    quizzes: qz.total,
                    tasks: tk.total,
                    conversations: chatCount
                },
                flashcards: {
                    total: fc.total,
                    mastered: fc.mastered,
                    reviewing: fc.reviewing,
                    learning: fc.learning,
                    masteryRate: fc.total > 0 ? Math.round((fc.mastered / fc.total) * 100) : 0,
                    totalReviews: fc.totalReviews
                },
                quizzes: {
                    total: qz.total,
                    completed: qz.completed,
                    averageScore: Math.round(qz.avgScore || 0),
                    totalQuestions: qz.totalQuestions
                },
                tasks: {
                    total: tk.total,
                    completed: tk.completed,
                    pending: tk.pending,
                    completionRate: tk.total > 0 ? Math.round((tk.completed / tk.total) * 100) : 0
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get progress charts data
 * GET /api/analytics/charts
 */
const getProgressCharts = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { days = 7 } = req.query;
        const numDays = parseInt(days) || 7;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - numDays);
        startDate.setHours(0, 0, 0, 0);

        // Get daily activity data
        const [
            flashcardActivity,
            quizActivity,
            taskActivity
        ] = await Promise.all([
            // Flashcard reviews by day
            Flashcard.aggregate([
                { $match: { userId, 'reviewHistory.reviewedAt': { $gte: startDate } } },
                { $unwind: '$reviewHistory' },
                { $match: { 'reviewHistory.reviewedAt': { $gte: startDate } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$reviewHistory.reviewedAt' } },
                        reviews: { $sum: 1 },
                        correctReviews: { $sum: { $cond: [{ $gte: ['$reviewHistory.quality', 3] }, 1, 0] } }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Quizzes by day
            Quiz.aggregate([
                { $match: { userId, completedAt: { $gte: startDate } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
                        quizzes: { $sum: 1 },
                        avgScore: { $avg: '$results.percentage' }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Tasks completed by day
            Task.aggregate([
                { $match: { userId, completedAt: { $gte: startDate } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
                        completed: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);

        // Build day-by-day data
        const dailyData = [];
        for (let i = 0; i < numDays; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];

            const fc = flashcardActivity.find(f => f._id === dateStr) || { reviews: 0, correctReviews: 0 };
            const qz = quizActivity.find(q => q._id === dateStr) || { quizzes: 0, avgScore: 0 };
            const tk = taskActivity.find(t => t._id === dateStr) || { completed: 0 };

            dailyData.push({
                date: dateStr,
                flashcardReviews: fc.reviews,
                flashcardAccuracy: fc.reviews > 0 ? Math.round((fc.correctReviews / fc.reviews) * 100) : 0,
                quizzesCompleted: qz.quizzes,
                quizAvgScore: Math.round(qz.avgScore || 0),
                tasksCompleted: tk.completed
            });
        }

        // Calculate streaks
        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;

        for (let i = dailyData.length - 1; i >= 0; i--) {
            const hasActivity = dailyData[i].flashcardReviews > 0 ||
                dailyData[i].quizzesCompleted > 0 ||
                dailyData[i].tasksCompleted > 0;

            if (hasActivity) {
                tempStreak++;
                if (i === dailyData.length - 1 || i === dailyData.length - 2) {
                    currentStreak = tempStreak;
                }
            } else {
                longestStreak = Math.max(longestStreak, tempStreak);
                tempStreak = 0;
            }
        }
        longestStreak = Math.max(longestStreak, tempStreak);

        res.json({
            success: true,
            data: {
                period: `${numDays} days`,
                dailyData,
                streaks: {
                    current: currentStreak,
                    longest: longestStreak
                },
                totals: {
                    flashcardReviews: dailyData.reduce((sum, d) => sum + d.flashcardReviews, 0),
                    quizzesCompleted: dailyData.reduce((sum, d) => sum + d.quizzesCompleted, 0),
                    tasksCompleted: dailyData.reduce((sum, d) => sum + d.tasksCompleted, 0)
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get AI usage metrics
 * GET /api/analytics/usage
 */
const getUsageMetrics = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const user = req.user;

        // Get current period usage from user model
        const usage = user.usage || {
            chat: { count: 0 },
            flashcards: { count: 0 },
            quizzes: { count: 0 },
            mindmaps: { count: 0 }
        };

        // Get limits based on subscription
        const limits = getLimitsForPlan(user.subscription?.plan || 'free');

        // Calculate AI generation stats
        const [aiFlashcards, aiQuizzes, conversationStats] = await Promise.all([
            Flashcard.countDocuments({ userId, isAIGenerated: true }),
            Quiz.countDocuments({ userId, isAIGenerated: true }),
            Conversation.aggregate([
                { $match: { userId } },
                {
                    $group: {
                        _id: null,
                        totalConversations: { $sum: 1 },
                        totalMessages: { $sum: '$messageCount' },
                        totalTokens: { $sum: '$totalTokens' }
                    }
                }
            ])
        ]);

        const convStats = conversationStats[0] || { totalConversations: 0, totalMessages: 0, totalTokens: 0 };

        res.json({
            success: true,
            data: {
                subscription: user.subscription?.plan || 'free',
                currentUsage: {
                    chat: usage.chat?.count || 0,
                    flashcards: usage.flashcards?.count || 0,
                    quizzes: usage.quizzes?.count || 0,
                    mindmaps: usage.mindmaps?.count || 0
                },
                limits,
                remaining: {
                    chat: Math.max(0, limits.chat - (usage.chat?.count || 0)),
                    flashcards: Math.max(0, limits.flashcards - (usage.flashcards?.count || 0)),
                    quizzes: Math.max(0, limits.quizzes - (usage.quizzes?.count || 0)),
                    mindmaps: Math.max(0, limits.mindmaps - (usage.mindmaps?.count || 0))
                },
                allTime: {
                    aiFlashcardsGenerated: aiFlashcards,
                    aiQuizzesGenerated: aiQuizzes,
                    totalConversations: convStats.totalConversations,
                    totalChatMessages: convStats.totalMessages,
                    totalTokensUsed: convStats.totalTokens
                },
                resetDate: getNextResetDate()
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get subject/course performance breakdown
 * GET /api/analytics/subjects
 */
const getSubjectPerformance = async (req, res, next) => {
    try {
        const userId = req.user._id;

        // Get courses with statistics
        const courses = await Course.find({ userId }).lean();

        const subjectStats = await Promise.all(
            courses.map(async (course) => {
                // Get flashcard stats for this course
                const fcStats = await Flashcard.aggregate([
                    { $match: { userId, courseId: course._id } },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: 1 },
                            mastered: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'mastered'] }, 1, 0] } }
                        }
                    }
                ]);

                // Get quiz stats for this course
                const qzStats = await Quiz.aggregate([
                    { $match: { userId, courseId: course._id, status: 'completed' } },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: 1 },
                            avgScore: { $avg: '$results.percentage' }
                        }
                    }
                ]);

                const fc = fcStats[0] || { total: 0, mastered: 0 };
                const qz = qzStats[0] || { total: 0, avgScore: 0 };

                return {
                    courseId: course._id,
                    courseName: course.title,
                    subjects: course.subjects?.length || 0,
                    flashcards: {
                        total: fc.total,
                        mastered: fc.mastered,
                        masteryRate: fc.total > 0 ? Math.round((fc.mastered / fc.total) * 100) : 0
                    },
                    quizzes: {
                        total: qz.total,
                        avgScore: Math.round(qz.avgScore || 0)
                    }
                };
            })
        );

        res.json({
            success: true,
            data: { subjects: subjectStats }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getLimitsForPlan(plan) {
    const limits = {
        free: { chat: 10, flashcards: 2, quizzes: 1, mindmaps: 1 },
        pro: { chat: 50, flashcards: 5, quizzes: 3, mindmaps: 2 },
        student: { chat: 150, flashcards: 15, quizzes: 8, mindmaps: 5 },
        elite: { chat: 150, flashcards: 15, quizzes: 8, mindmaps: 5 }
    };
    return limits[plan] || limits.free;
}

function getNextResetDate() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow.toISOString();
}

module.exports = {
    getUserStats,
    getProgressCharts,
    getUsageMetrics,
    getSubjectPerformance
};
