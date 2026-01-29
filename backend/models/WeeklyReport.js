/**
 * GRADIA - Weekly Report Model
 * 
 * AI-generated weekly performance reports
 * Generated via Gemini 2.5 Flash model
 * Automated every Sunday at 9 PM IST
 */

const mongoose = require('mongoose');

const weeklyReportSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // REPORT PERIOD
    // ==========================================
    weekStartDate: {
        type: Date,
        required: true
    },
    weekEndDate: {
        type: Date,
        required: true
    },

    // ==========================================
    // RAW METRICS
    // ==========================================
    metrics: {
        // Task completion
        tasksPlanned: { type: Number, default: 0 },
        tasksCompleted: { type: Number, default: 0 },
        taskCompletionRate: { type: Number, default: 0 }, // percentage

        // Study time
        studyHours: { type: Number, default: 0 },
        studyGoalHours: { type: Number, default: 10 }, // weekly goal
        studyGoalMet: { type: Boolean, default: false },

        // Quiz performance
        quizzesTaken: { type: Number, default: 0 },
        avgQuizScore: { type: Number, default: 0 },
        bestQuizScore: { type: Number, default: 0 },

        // Flashcard progress
        flashcardsStudied: { type: Number, default: 0 },
        flashcardsMastered: { type: Number, default: 0 },

        // AI tool usage
        aiChatMessages: { type: Number, default: 0 },
        aiToolsUsed: { type: Number, default: 0 },

        // Subject-wise study
        subjectsStudied: [{
            name: String,
            studyTime: Number, // minutes
            progress: Number // percentage
        }],

        // Topic analysis
        strongTopics: [String],
        weakTopics: [String]
    },

    // ==========================================
    // AI-GENERATED INSIGHTS (Pro/Student/Elite only)
    // ==========================================
    aiInsights: {
        // Performance summary (2-3 sentences)
        summary: String,

        // Top 3 achievements
        achievements: [String],

        // Areas for improvement (specific and actionable)
        improvements: [String],

        // Study plan suggestions for next week
        suggestions: [String],

        // Motivational message
        motivationalMessage: String,

        // Weekly grade/rating
        weeklyGrade: {
            type: String,
            enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F']
        },

        // Focus areas for next week
        focusAreas: [String]
    },

    // ==========================================
    // COMPARISON WITH PREVIOUS WEEK
    // ==========================================
    comparison: {
        studyTimeChange: Number, // percentage change
        taskCompletionChange: Number,
        quizScoreChange: Number,
        overallTrend: {
            type: String,
            enum: ['improving', 'stable', 'declining']
        }
    },

    // ==========================================
    // REPORT STATUS
    // ==========================================
    status: {
        type: String,
        enum: ['pending', 'generated', 'failed'],
        default: 'pending'
    },
    generatedAt: Date,

    // Was AI insights included?
    hasAIInsights: {
        type: Boolean,
        default: false
    },

    // User feedback
    userRating: {
        type: Number,
        min: 1,
        max: 5
    },
    userFeedback: String,

    // Was the report read?
    isRead: {
        type: Boolean,
        default: false
    },
    readAt: Date
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
weeklyReportSchema.index({ userId: 1, weekStartDate: -1 });
weeklyReportSchema.index({ userId: 1, status: 1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Mark report as read
 */
weeklyReportSchema.methods.markAsRead = function () {
    this.isRead = true;
    this.readAt = new Date();
};

/**
 * Calculate completion rate
 */
weeklyReportSchema.methods.calculateCompletionRate = function () {
    if (this.metrics.tasksPlanned === 0) return 0;
    return Math.round((this.metrics.tasksCompleted / this.metrics.tasksPlanned) * 100);
};

/**
 * Get report summary for listing
 * @returns {object}
 */
weeklyReportSchema.methods.getSummary = function () {
    return {
        id: this._id,
        weekStartDate: this.weekStartDate,
        weekEndDate: this.weekEndDate,
        weeklyGrade: this.aiInsights?.weeklyGrade,
        taskCompletionRate: this.metrics.taskCompletionRate,
        studyHours: this.metrics.studyHours,
        avgQuizScore: this.metrics.avgQuizScore,
        isRead: this.isRead,
        hasAIInsights: this.hasAIInsights,
        generatedAt: this.generatedAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get user's recent reports
 * @param {string} userId - User ID
 * @param {number} limit - Max number to return
 * @returns {Promise<array>}
 */
weeklyReportSchema.statics.getUserReports = async function (userId, limit = 12) {
    const reports = await this.find({ userId, status: 'generated' })
        .sort({ weekStartDate: -1 })
        .limit(limit);

    return reports.map(r => r.getSummary());
};

/**
 * Get the most recent report for a user
 * @param {string} userId - User ID
 * @returns {Promise<object|null>}
 */
weeklyReportSchema.statics.getLatestReport = async function (userId) {
    return this.findOne({ userId, status: 'generated' })
        .sort({ weekStartDate: -1 });
};

/**
 * Check if report exists for a given week
 * @param {string} userId - User ID
 * @param {Date} weekStart - Week start date
 * @returns {Promise<boolean>}
 */
weeklyReportSchema.statics.existsForWeek = async function (userId, weekStart) {
    const report = await this.findOne({ userId, weekStartDate: weekStart });
    return !!report;
};

/**
 * Get unread reports count
 * @param {string} userId - User ID
 * @returns {Promise<number>}
 */
weeklyReportSchema.statics.getUnreadCount = async function (userId) {
    return this.countDocuments({ userId, isRead: false, status: 'generated' });
};

const WeeklyReport = mongoose.model('WeeklyReport', weeklyReportSchema);

module.exports = WeeklyReport;
