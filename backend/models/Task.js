/**
 * GRADIA - Task Model
 * 
 * Schema for study tasks and calendar events
 * Syncs between Calendar and Dashboard
 */

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // TASK DETAILS
    // ==========================================
    title: {
        type: String,
        required: [true, 'Task title is required'],
        trim: true,
        maxlength: [200, 'Task title cannot exceed 200 characters']
    },
    description: {
        type: String,
        default: '',
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },

    // ==========================================
    // PRIORITY & STATUS
    // ==========================================
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'cancelled'],
        default: 'pending'
    },

    // ==========================================
    // SCHEDULING
    // ==========================================
    dueDate: {
        type: Date,
        required: [true, 'Due date is required'],
        index: true
    },
    dueTime: {
        type: String, // Format: "HH:mm"
        default: null
    },
    reminderDate: Date,

    // ==========================================
    // ASSOCIATIONS
    // ==========================================
    // Link to course/subject/chapter/topic
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },
    subjectId: mongoose.Schema.Types.ObjectId,
    chapterId: mongoose.Schema.Types.ObjectId,
    topicId: mongoose.Schema.Types.ObjectId,

    // Subject name for quick access
    subjectName: String,

    // ==========================================
    // RECURRENCE (Future feature)
    // ==========================================
    isRecurring: {
        type: Boolean,
        default: false
    },
    recurrence: {
        pattern: {
            type: String,
            enum: ['daily', 'weekly', 'monthly', null],
            default: null
        },
        endDate: Date,
        daysOfWeek: [Number] // 0-6 for Sunday-Saturday
    },

    // ==========================================
    // COMPLETION DETAILS
    // ==========================================
    completedAt: Date,

    // Study time tracking
    estimatedMinutes: {
        type: Number,
        default: 30
    },
    actualTimeSpent: { // Total seconds actually spent (from timer)
        type: Number,
        default: 0
    },

    // Timer-related fields (NEW)
    timer: {
        isActive: { type: Boolean, default: false },
        startedAt: { type: Date, default: null },
        pausedAt: { type: Date, default: null },
        totalElapsedSeconds: { type: Number, default: 0 },
        estimatedSeconds: { type: Number, default: null },

        // Session tracking
        sessions: [{
            startedAt: Date,
            endedAt: Date,
            durationSeconds: Number
        }]
    },

    actualMinutes: { // Legacy field, keeping for backward compatibility if needed, but actualTimeSpent is preferred
        type: Number,
        default: 0
    },

    // ==========================================
    // METADATA
    // ==========================================
    tags: [{
        type: String,
        trim: true
    }],
    notes: String,

    // Calendar display color
    color: {
        type: String,
        default: '#135bec'
    }
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, dueDate: 1, status: 1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Mark task as completed
 */
taskSchema.methods.complete = function () {
    this.status = 'completed';
    this.completedAt = new Date();
};

/**
 * Check if task is overdue
 * @returns {boolean}
 */
taskSchema.methods.isOverdue = function () {
    if (this.status === 'completed' || this.status === 'cancelled') return false;
    return new Date() > this.dueDate;
};

/**
 * Get task for API response
 * @returns {object}
 */
taskSchema.methods.toJSON = function () {
    return {
        id: this._id,
        title: this.title,
        description: this.description,
        priority: this.priority,
        status: this.status,
        dueDate: this.dueDate,
        dueTime: this.dueTime,
        subjectName: this.subjectName,
        isOverdue: this.isOverdue(),
        estimatedMinutes: this.estimatedMinutes,
        completedAt: this.completedAt,
        color: this.color,
        tags: this.tags,
        createdAt: this.createdAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get today's tasks for a user
 * @param {string} userId - User ID
 * @returns {Promise<array>}
 */
taskSchema.statics.getTodaysTasks = async function (userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.find({
        userId,
        dueDate: { $gte: today, $lt: tomorrow },
        status: { $ne: 'cancelled' }
    }).sort({ priority: -1, dueTime: 1 });
};

/**
 * Get upcoming tasks (next 7 days)
 * @param {string} userId - User ID
 * @returns {Promise<array>}
 */
taskSchema.statics.getUpcomingTasks = async function (userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return this.find({
        userId,
        dueDate: { $gte: today, $lte: nextWeek },
        status: { $nin: ['completed', 'cancelled'] }
    }).sort({ dueDate: 1, priority: -1 });
};

/**
 * Get overdue tasks
 * @param {string} userId - User ID
 * @returns {Promise<array>}
 */
taskSchema.statics.getOverdueTasks = async function (userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.find({
        userId,
        dueDate: { $lt: today },
        status: { $nin: ['completed', 'cancelled'] }
    }).sort({ dueDate: 1 });
};

/**
 * Get tasks for a specific date range (calendar view)
 * @param {string} userId - User ID
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Promise<array>}
 */
taskSchema.statics.getTasksInRange = async function (userId, startDate, endDate) {
    return this.find({
        userId,
        dueDate: { $gte: startDate, $lte: endDate },
        status: { $ne: 'cancelled' }
    }).sort({ dueDate: 1, dueTime: 1 });
};

/**
 * Get task completion stats for a user
 * @param {string} userId - User ID
 * @returns {Promise<object>}
 */
taskSchema.statics.getCompletionStats = async function (userId) {
    const [stats] = await this.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                completed: {
                    $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                },
                pending: {
                    $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                },
                inProgress: {
                    $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
                }
            }
        }
    ]);

    return stats || { total: 0, completed: 0, pending: 0, inProgress: 0 };
};

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
