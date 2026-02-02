/**
 * GRADIA - Task Controller
 * 
 * Study planner task management
 * CRUD operations for tasks and calendar integration
 */

const Task = require('../models/Task');

// ==========================================
// TASK CRUD OPERATIONS
// ==========================================

/**
 * Create a new task
 * POST /api/tasks
 */
const createTask = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const {
            title,
            description,
            dueDate,
            priority,
            courseId,
            subjectId,
            topicId,
            estimatedDuration,
            tags
        } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                error: 'Task title is required',
                code: 'MISSING_TITLE'
            });
        }

        // Validate due date is not in the past (No Time Travel Rule)
        if (dueDate) {
            const taskDueDate = new Date(dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset to midnight

            // Allow tasks for 'today' but strict check for 'yesterday'
            if (taskDueDate < today) {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot create tasks with past due dates',
                    code: 'INVALID_DATE'
                });
            }
        }

        const task = new Task({
            userId,
            title,
            description: description || '',
            dueDate: dueDate ? new Date(dueDate) : null,
            priority: priority || 'medium',
            status: 'pending',
            courseId: courseId || null,
            subjectId: subjectId || null,
            topicId: topicId || null,
            estimatedDuration: estimatedDuration || 30,
            tags: tags || []
        });

        await task.save();

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: { task }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get tasks for user
 * GET /api/tasks
 */
const getTasks = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const {
            status,
            priority,
            courseId,
            dueDate,
            startDate,
            endDate,
            overdue,
            today,
            upcoming,
            limit = 50,
            page = 1
        } = req.query;

        // Build query
        const query = { userId };

        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (courseId) query.courseId = courseId;

        // Date filters
        if (dueDate) {
            const date = new Date(dueDate);
            query.dueDate = {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lte: new Date(date.setHours(23, 59, 59, 999))
            };
        } else if (startDate && endDate) {
            query.dueDate = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        // Special filters
        if (overdue === 'true') {
            query.dueDate = { $lt: new Date() };
            query.status = { $ne: 'completed' };
        }

        if (today === 'true') {
            const now = new Date();
            query.dueDate = {
                $gte: new Date(now.setHours(0, 0, 0, 0)),
                $lte: new Date(now.setHours(23, 59, 59, 999))
            };
        }

        if (upcoming === 'true') {
            const now = new Date();
            const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            query.dueDate = { $gte: now, $lte: nextWeek };
            query.status = { $ne: 'completed' };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [tasks, total] = await Promise.all([
            Task.find(query)
                .sort({ dueDate: 1, priority: -1, createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .populate('courseId', 'title')
                .lean(),
            Task.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: {
                tasks,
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
 * Get a single task
 * GET /api/tasks/:taskId
 */
const getTask = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const userId = req.user._id;

        const task = await Task.findOne({ _id: taskId, userId })
            .populate('courseId', 'title');

        if (!task) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            data: { task }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a task
 * PUT /api/tasks/:taskId
 */
const updateTask = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const userId = req.user._id;
        const updates = req.body;

        const task = await Task.findOne({ _id: taskId, userId });

        if (!task) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                code: 'NOT_FOUND'
            });
        }

        // Apply updates
        const allowedUpdates = [
            'title', 'description', 'dueDate', 'priority',
            'status', 'estimatedDuration', 'tags', 'notes'
        ];

        allowedUpdates.forEach(field => {
            if (updates[field] !== undefined) {
                task[field] = updates[field];
            }
        });

        // Handle status changes
        if (updates.status === 'completed' && task.status !== 'completed') {
            task.completedAt = new Date();
        } else if (updates.status !== 'completed') {
            task.completedAt = null;
        }

        await task.save();

        res.json({
            success: true,
            message: 'Task updated successfully',
            data: { task }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a task
 * DELETE /api/tasks/:taskId
 */
const deleteTask = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const userId = req.user._id;

        const task = await Task.findOneAndDelete({ _id: taskId, userId });

        if (!task) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Complete a task
 * POST /api/tasks/:taskId/complete
 */
const completeTask = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const { actualDuration } = req.body;
        const userId = req.user._id;

        const task = await Task.findOne({ _id: taskId, userId });

        if (!task) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                code: 'NOT_FOUND'
            });
        }

        task.status = 'completed';
        task.completedAt = new Date();
        if (actualDuration) {
            task.actualDuration = actualDuration;
        }

        await task.save();

        res.json({
            success: true,
            message: 'Task completed',
            data: { task }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get task statistics
 * GET /api/tasks/stats
 */
const getTaskStats = async (req, res, next) => {
    try {
        const userId = req.user._id;

        const [statusCounts, overdueTasks, todayTasks] = await Promise.all([
            Task.aggregate([
                { $match: { userId } },
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),
            Task.countDocuments({
                userId,
                dueDate: { $lt: new Date() },
                status: { $ne: 'completed' }
            }),
            Task.countDocuments({
                userId,
                dueDate: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0)),
                    $lte: new Date(new Date().setHours(23, 59, 59, 999))
                }
            })
        ]);

        const stats = {
            pending: 0,
            inProgress: 0,
            completed: 0,
            overdue: overdueTasks,
            today: todayTasks
        };

        statusCounts.forEach(s => {
            if (s._id === 'pending') stats.pending = s.count;
            if (s._id === 'in_progress') stats.inProgress = s.count;
            if (s._id === 'completed') stats.completed = s.count;
        });

        stats.total = stats.pending + stats.inProgress + stats.completed;
        stats.completionRate = stats.total > 0
            ? Math.round((stats.completed / stats.total) * 100)
            : 0;

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get tasks for calendar view (by date range)
 * GET /api/tasks/calendar
 */
const getCalendarTasks = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { start, end } = req.query;

        if (!start || !end) {
            return res.status(400).json({
                success: false,
                error: 'Start and end dates are required',
                code: 'MISSING_DATES'
            });
        }

        const tasks = await Task.find({
            userId,
            dueDate: {
                $gte: new Date(start),
                $lte: new Date(end)
            }
        }).select('title dueDate priority status courseId')
            .populate('courseId', 'title')
            .sort({ dueDate: 1 });

        // Group by date for calendar display
        const tasksByDate = {};
        tasks.forEach(task => {
            const dateKey = task.dueDate.toISOString().split('T')[0];
            if (!tasksByDate[dateKey]) {
                tasksByDate[dateKey] = [];
            }
            tasksByDate[dateKey].push(task);
        });

        res.json({
            success: true,
            data: {
                tasks,
                tasksByDate,
                count: tasks.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Start task timer
 * POST /api/tasks/:id/start
 */
const startTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const task = await Task.findOne({ _id: id, userId });
        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        // Check if already active
        if (task.timer.isActive) {
            return res.status(400).json({ success: false, error: 'Task timer already running' });
        }

        // Start timer
        const now = new Date();
        task.timer.isActive = true;
        task.timer.startedAt = now;
        task.timer.pausedAt = null;

        // Set estimated seconds if not set
        if (!task.timer.estimatedSeconds && task.estimatedMinutes) {
            task.timer.estimatedSeconds = task.estimatedMinutes * 60;
        }

        task.status = 'in_progress';

        await task.save();

        res.json({ success: true, task });
    } catch (error) {
        next(error);
    }
};

/**
 * Pause task timer
 * POST /api/tasks/:id/pause
 */
const pauseTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const task = await Task.findOne({ _id: id, userId });
        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        if (!task.timer.isActive) {
            return res.status(400).json({ success: false, error: 'Task timer is not active' });
        }

        // Calculate elapsed time for this session
        const now = new Date();
        const sessionElapsed = Math.floor((now - task.timer.startedAt) / 1000);

        task.timer.isActive = false;
        task.timer.pausedAt = now;
        task.timer.totalElapsedSeconds += sessionElapsed;

        await task.save();

        res.json({ success: true, task });
    } catch (error) {
        next(error);
    }
};

/**
 * Resume task timer
 * POST /api/tasks/:id/resume
 */
const resumeTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const task = await Task.findOne({ _id: id, userId });
        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        if (task.timer.isActive) {
            return res.status(400).json({ success: false, error: 'Task timer already running' });
        }

        // Resume timer
        const now = new Date();
        task.timer.isActive = true;
        task.timer.startedAt = now;
        task.timer.pausedAt = null;

        await task.save();

        res.json({ success: true, task });
    } catch (error) {
        next(error);
    }
};

/**
 * Stop task timer (finish task)
 * POST /api/tasks/:id/stop
 */
const stopTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const task = await Task.findOne({ _id: id, userId });
        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        // Calculate final elapsed time
        const now = new Date();
        let finalElapsed = task.timer.totalElapsedSeconds;

        if (task.timer.isActive) {
            const sessionElapsed = Math.floor((now - task.timer.startedAt) / 1000);
            finalElapsed += sessionElapsed;
        }

        // Record the session
        task.timer.sessions.push({
            startedAt: task.timer.startedAt,
            endedAt: now,
            durationSeconds: finalElapsed - task.timer.totalElapsedSeconds
        });

        // Update task
        task.timer.isActive = false;
        task.timer.totalElapsedSeconds = finalElapsed;
        task.actualTimeSpent = finalElapsed;
        task.status = 'completed';
        task.completedAt = now;

        await task.save();

        res.json({
            success: true,
            task: task,
            timeSpent: finalElapsed
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getTasks,
    getTask,
    updateTask,
    deleteTask,
    completeTask,
    getTaskStats,
    getCalendarTasks,
    startTask,
    pauseTask,
    resumeTask,
    stopTask
};
