/**
 * GRADIA - Task Routes
 * 
 * POST /api/tasks - Create task
 * GET /api/tasks - Get tasks
 * GET /api/tasks/stats - Get statistics
 * GET /api/tasks/calendar - Get for calendar view
 * GET /api/tasks/:id - Get single task
 * PUT /api/tasks/:id - Update task
 * DELETE /api/tasks/:id - Delete task
 * POST /api/tasks/:id/complete - Complete task
 */

const express = require('express');
const router = express.Router();

const taskController = require('../controllers/taskController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

/**
 * Create a new task
 * @route POST /api/tasks
 * @body {string} title - Task title (required)
 * @body {string} description - Task description
 * @body {Date} dueDate - Due date
 * @body {string} priority - low/medium/high
 * @body {string} courseId - Associated course
 * @body {number} estimatedDuration - Duration in minutes
 * @body {array} tags - Task tags
 */
router.post('/', taskController.createTask);

/**
 * Get tasks for user
 * @route GET /api/tasks
 * @query {string} status - Filter by status
 * @query {string} priority - Filter by priority
 * @query {string} courseId - Filter by course
 * @query {string} dueDate - Filter by specific date
 * @query {string} startDate - Filter range start
 * @query {string} endDate - Filter range end
 * @query {boolean} overdue - Get overdue tasks
 * @query {boolean} today - Get today's tasks
 * @query {boolean} upcoming - Get upcoming week
 */
router.get('/', taskController.getTasks);

/**
 * Get task statistics
 * @route GET /api/tasks/stats
 */
router.get('/stats', taskController.getTaskStats);

/**
 * Get tasks for calendar view
 * @route GET /api/tasks/calendar
 * @query {string} start - Start date (required)
 * @query {string} end - End date (required)
 */
router.get('/calendar', taskController.getCalendarTasks);

/**
 * Get a single task
 * @route GET /api/tasks/:taskId
 */
router.get('/:taskId', taskController.getTask);

/**
 * Update a task
 * @route PUT /api/tasks/:taskId
 */
router.put('/:taskId', taskController.updateTask);

/**
 * Delete a task
 * @route DELETE /api/tasks/:taskId
 */
router.delete('/:taskId', taskController.deleteTask);

/**
 * Mark task as complete
 * @route POST /api/tasks/:taskId/complete
 * @body {number} actualDuration - Actual time spent (optional)
 */
router.post('/:taskId/complete', taskController.completeTask);

module.exports = router;
