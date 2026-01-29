/**
 * GRADIA - Course Controller
 * 
 * CRUD operations for courses, subjects, chapters, and topics
 * Hierarchical structure: Course → Subjects → Chapters → Topics
 */

const Course = require('../models/Course');
const { CloudStorageClient, getFilePath } = require('../config/storage');

// ==========================================
// COURSE OPERATIONS
// ==========================================

/**
 * Create a new course
 * POST /api/courses
 */
const createCourse = async (req, res, next) => {
    try {
        const { title, description } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                error: 'Course title is required',
                code: 'MISSING_TITLE'
            });
        }

        const course = new Course({
            userId: req.user._id,
            title,
            description: description || '',
            subjects: []
        });

        await course.save();

        res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: { course: course.getSummary() }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all courses for current user
 * GET /api/courses
 */
const getCourses = async (req, res, next) => {
    try {
        const { archived = false } = req.query;

        const courses = await Course.find({
            userId: req.user._id,
            isArchived: archived === 'true'
        }).sort({ lastAccessedAt: -1 });

        const summaries = courses.map(c => c.getSummary());

        res.json({
            success: true,
            data: {
                courses: summaries,
                count: summaries.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get a single course with full details
 * GET /api/courses/:courseId
 */
const getCourse = async (req, res, next) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        // Update last accessed
        course.lastAccessedAt = new Date();
        await course.save();

        res.json({
            success: true,
            data: { course }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a course
 * PUT /api/courses/:courseId
 */
const updateCourse = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const { title, description, isArchived } = req.body;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        if (title) course.title = title;
        if (description !== undefined) course.description = description;
        if (isArchived !== undefined) course.isArchived = isArchived;

        await course.save();

        res.json({
            success: true,
            message: 'Course updated successfully',
            data: { course: course.getSummary() }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a course
 * DELETE /api/courses/:courseId
 */
const deleteCourse = async (req, res, next) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findOneAndDelete({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        // TODO: Delete associated files from Cloud Storage

        res.json({
            success: true,
            message: 'Course deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// SUBJECT OPERATIONS
// ==========================================

/**
 * Add a subject to a course
 * POST /api/courses/:courseId/subjects
 */
const addSubject = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const { name, description, color, icon } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                error: 'Subject name is required',
                code: 'MISSING_NAME'
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const newSubject = {
            name,
            description: description || '',
            color: color || '#135bec',
            icon: icon || 'book',
            order: course.subjects.length,
            chapters: []
        };

        course.subjects.push(newSubject);
        await course.save();

        const addedSubject = course.subjects[course.subjects.length - 1];

        res.status(201).json({
            success: true,
            message: 'Subject added successfully',
            data: { subject: addedSubject }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a subject
 * PUT /api/courses/:courseId/subjects/:subjectId
 */
const updateSubject = async (req, res, next) => {
    try {
        const { courseId, subjectId } = req.params;
        const { name, description, color, icon, order } = req.body;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const subject = course.subjects.id(subjectId);
        if (!subject) {
            return res.status(404).json({
                success: false,
                error: 'Subject not found',
                code: 'NOT_FOUND'
            });
        }

        if (name) subject.name = name;
        if (description !== undefined) subject.description = description;
        if (color) subject.color = color;
        if (icon) subject.icon = icon;
        if (order !== undefined) subject.order = order;

        await course.save();

        res.json({
            success: true,
            message: 'Subject updated successfully',
            data: { subject }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a subject
 * DELETE /api/courses/:courseId/subjects/:subjectId
 */
const deleteSubject = async (req, res, next) => {
    try {
        const { courseId, subjectId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const subject = course.subjects.id(subjectId);
        if (!subject) {
            return res.status(404).json({
                success: false,
                error: 'Subject not found',
                code: 'NOT_FOUND'
            });
        }

        subject.deleteOne();
        course.calculateProgress();
        await course.save();

        res.json({
            success: true,
            message: 'Subject deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// CHAPTER OPERATIONS
// ==========================================

/**
 * Add a chapter to a subject
 * POST /api/courses/:courseId/subjects/:subjectId/chapters
 */
const addChapter = async (req, res, next) => {
    try {
        const { courseId, subjectId } = req.params;
        const { title, description } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                error: 'Chapter title is required',
                code: 'MISSING_TITLE'
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const subject = course.subjects.id(subjectId);
        if (!subject) {
            return res.status(404).json({
                success: false,
                error: 'Subject not found',
                code: 'NOT_FOUND'
            });
        }

        const newChapter = {
            title,
            description: description || '',
            order: subject.chapters.length,
            topics: []
        };

        subject.chapters.push(newChapter);
        await course.save();

        const addedChapter = subject.chapters[subject.chapters.length - 1];

        res.status(201).json({
            success: true,
            message: 'Chapter added successfully',
            data: { chapter: addedChapter }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a chapter
 * PUT /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId
 */
const updateChapter = async (req, res, next) => {
    try {
        const { courseId, subjectId, chapterId } = req.params;
        const { title, description, order } = req.body;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const subject = course.subjects.id(subjectId);
        if (!subject) {
            return res.status(404).json({
                success: false,
                error: 'Subject not found',
                code: 'NOT_FOUND'
            });
        }

        const chapter = subject.chapters.id(chapterId);
        if (!chapter) {
            return res.status(404).json({
                success: false,
                error: 'Chapter not found',
                code: 'NOT_FOUND'
            });
        }

        if (title) chapter.title = title;
        if (description !== undefined) chapter.description = description;
        if (order !== undefined) chapter.order = order;

        await course.save();

        res.json({
            success: true,
            message: 'Chapter updated successfully',
            data: { chapter }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a chapter
 * DELETE /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId
 */
const deleteChapter = async (req, res, next) => {
    try {
        const { courseId, subjectId, chapterId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const subject = course.subjects.id(subjectId);
        if (!subject) {
            return res.status(404).json({
                success: false,
                error: 'Subject not found',
                code: 'NOT_FOUND'
            });
        }

        const chapter = subject.chapters.id(chapterId);
        if (!chapter) {
            return res.status(404).json({
                success: false,
                error: 'Chapter not found',
                code: 'NOT_FOUND'
            });
        }

        chapter.deleteOne();
        course.calculateProgress();
        await course.save();

        res.json({
            success: true,
            message: 'Chapter deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// TOPIC OPERATIONS
// ==========================================

/**
 * Add a topic to a chapter
 * POST /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId/topics
 */
const addTopic = async (req, res, next) => {
    try {
        const { courseId, subjectId, chapterId } = req.params;
        const { title, content } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                error: 'Topic title is required',
                code: 'MISSING_TITLE'
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const subject = course.subjects.id(subjectId);
        if (!subject) {
            return res.status(404).json({
                success: false,
                error: 'Subject not found',
                code: 'NOT_FOUND'
            });
        }

        const chapter = subject.chapters.id(chapterId);
        if (!chapter) {
            return res.status(404).json({
                success: false,
                error: 'Chapter not found',
                code: 'NOT_FOUND'
            });
        }

        const newTopic = {
            title,
            content: content || '',
            completed: false,
            attachedFiles: [],
            studyTime: 0
        };

        chapter.topics.push(newTopic);
        course.calculateProgress();
        await course.save();

        const addedTopic = chapter.topics[chapter.topics.length - 1];

        res.status(201).json({
            success: true,
            message: 'Topic added successfully',
            data: { topic: addedTopic }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a topic
 * PUT /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId/topics/:topicId
 */
const updateTopic = async (req, res, next) => {
    try {
        const { courseId, subjectId, chapterId, topicId } = req.params;
        const { title, content, completed } = req.body;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const found = course.findTopic(topicId);
        if (!found) {
            return res.status(404).json({
                success: false,
                error: 'Topic not found',
                code: 'NOT_FOUND'
            });
        }

        const { topic } = found;

        if (title) topic.title = title;
        if (content !== undefined) topic.content = content;
        if (completed !== undefined) {
            topic.completed = completed;
            if (completed) {
                topic.completedAt = new Date();
            }
        }

        course.calculateProgress();
        await course.save();

        res.json({
            success: true,
            message: 'Topic updated successfully',
            data: { topic }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a topic
 * DELETE /api/courses/:courseId/subjects/:subjectId/chapters/:chapterId/topics/:topicId
 */
const deleteTopic = async (req, res, next) => {
    try {
        const { courseId, topicId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const found = course.findTopic(topicId);
        if (!found) {
            return res.status(404).json({
                success: false,
                error: 'Topic not found',
                code: 'NOT_FOUND'
            });
        }

        found.topic.deleteOne();
        course.calculateProgress();
        await course.save();

        res.json({
            success: true,
            message: 'Topic deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Attach a file to a topic
 * POST /api/courses/:courseId/topics/:topicId/files
 */
const attachFileToTopic = async (req, res, next) => {
    try {
        const { courseId, topicId } = req.params;
        const { filename, storagePath, fileType, fileSize, mimeType } = req.body;

        if (!filename || !storagePath) {
            return res.status(400).json({
                success: false,
                error: 'Filename and storage path are required',
                code: 'MISSING_FIELDS'
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const found = course.findTopic(topicId);
        if (!found) {
            return res.status(404).json({
                success: false,
                error: 'Topic not found',
                code: 'NOT_FOUND'
            });
        }

        const fileAttachment = {
            filename,
            storagePath,
            fileType: fileType || 'other',
            fileSize: fileSize || 0,
            mimeType,
            uploadedAt: new Date()
        };

        found.topic.attachedFiles.push(fileAttachment);
        await course.save();

        res.status(201).json({
            success: true,
            message: 'File attached successfully',
            data: { file: fileAttachment }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove a file from a topic
 * DELETE /api/courses/:courseId/topics/:topicId/files/:fileId
 */
const removeFileFromTopic = async (req, res, next) => {
    try {
        const { courseId, topicId, fileId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            userId: req.user._id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found',
                code: 'NOT_FOUND'
            });
        }

        const found = course.findTopic(topicId);
        if (!found) {
            return res.status(404).json({
                success: false,
                error: 'Topic not found',
                code: 'NOT_FOUND'
            });
        }

        const file = found.topic.attachedFiles.id(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                error: 'File not found',
                code: 'NOT_FOUND'
            });
        }

        // Optionally delete from Cloud Storage
        if (CloudStorageClient.isConfigured()) {
            try {
                await CloudStorageClient.deleteFile(file.storagePath);
            } catch (e) {
                console.warn('Failed to delete file from storage:', e.message);
            }
        }

        file.deleteOne();
        await course.save();

        res.json({
            success: true,
            message: 'File removed successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    // Course
    createCourse,
    getCourses,
    getCourse,
    updateCourse,
    deleteCourse,
    // Subject
    addSubject,
    updateSubject,
    deleteSubject,
    // Chapter
    addChapter,
    updateChapter,
    deleteChapter,
    // Topic
    addTopic,
    updateTopic,
    deleteTopic,
    // Files
    attachFileToTopic,
    removeFileFromTopic
};
