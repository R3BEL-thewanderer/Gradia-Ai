/**
 * GRADIA - Course Routes
 * 
 * REST API for course management
 * Hierarchical: Course → Subjects → Chapters → Topics
 */

const express = require('express');
const router = express.Router();

const courseController = require('../controllers/courseController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// ==========================================
// COURSE ROUTES
// ==========================================

/**
 * Create a new course
 * @route POST /api/courses
 */
router.post('/', courseController.createCourse);

/**
 * Get all courses for current user
 * @route GET /api/courses
 * @query {boolean} archived - Include archived courses
 */
router.get('/', courseController.getCourses);

/**
 * Get a single course
 * @route GET /api/courses/:courseId
 */
router.get('/:courseId', courseController.getCourse);

/**
 * Update a course
 * @route PUT /api/courses/:courseId
 */
router.put('/:courseId', courseController.updateCourse);

/**
 * Delete a course
 * @route DELETE /api/courses/:courseId
 */
router.delete('/:courseId', courseController.deleteCourse);

// ==========================================
// SUBJECT ROUTES
// ==========================================

/**
 * Add a subject to a course
 * @route POST /api/courses/:courseId/subjects
 */
router.post('/:courseId/subjects', courseController.addSubject);

/**
 * Update a subject
 * @route PUT /api/courses/:courseId/subjects/:subjectId
 */
router.put('/:courseId/subjects/:subjectId', courseController.updateSubject);

/**
 * Delete a subject
 * @route DELETE /api/courses/:courseId/subjects/:subjectId
 */
router.delete('/:courseId/subjects/:subjectId', courseController.deleteSubject);

// ==========================================
// CHAPTER ROUTES
// ==========================================

/**
 * Add a chapter to a subject
 * @route POST /api/courses/:courseId/subjects/:subjectId/chapters
 */
router.post('/:courseId/subjects/:subjectId/chapters', courseController.addChapter);

/**
 * Update a chapter
 * @route PUT /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId
 */
router.put('/:courseId/subjects/:subjectId/chapters/:chapterId', courseController.updateChapter);

/**
 * Delete a chapter
 * @route DELETE /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId
 */
router.delete('/:courseId/subjects/:subjectId/chapters/:chapterId', courseController.deleteChapter);

// ==========================================
// TOPIC ROUTES
// ==========================================

/**
 * Add a topic to a chapter
 * @route POST /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId/topics
 */
router.post('/:courseId/subjects/:subjectId/chapters/:chapterId/topics', courseController.addTopic);

/**
 * Update a topic
 * @route PUT /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId/topics/:topicId
 */
router.put('/:courseId/subjects/:subjectId/chapters/:chapterId/topics/:topicId', courseController.updateTopic);

/**
 * Delete a topic
 * @route DELETE /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId/topics/:topicId
 */
router.delete('/:courseId/subjects/:subjectId/chapters/:chapterId/topics/:topicId', courseController.deleteTopic);

// ==========================================
// TOPIC FILE ATTACHMENT ROUTES
// ==========================================

/**
 * Attach a file to a topic
 * @route POST /api/courses/:courseId/topics/:topicId/files
 */
router.post('/:courseId/topics/:topicId/files', courseController.attachFileToTopic);

/**
 * Remove a file from a topic
 * @route DELETE /api/courses/:courseId/topics/:topicId/files/:fileId
 */
router.delete('/:courseId/topics/:topicId/files/:fileId', courseController.removeFileFromTopic);

module.exports = router;
