/**
 * GRADIA - Course Model
 * 
 * Hierarchical course structure:
 * Course → Subjects → Chapters → Topics
 * 
 * Each topic can have file attachments stored in Cloud Storage
 */

const mongoose = require('mongoose');

// ==========================================
// TOPIC SCHEMA (Lowest level)
// ==========================================
const topicSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Topic title is required'],
        trim: true,
        maxlength: [200, 'Topic title cannot exceed 200 characters']
    },
    content: {
        type: String,
        default: ''
    },
    completed: {
        type: Boolean,
        default: false
    },
    completedAt: Date,
    // File attachments (stored in Cloud Storage)
    attachedFiles: [{
        filename: {
            type: String,
            required: true
        },
        storagePath: {
            type: String,
            required: true // gs://gradia-user-uploads/...
        },
        fileType: {
            type: String,
            enum: ['pdf', 'docx', 'txt', 'image', 'other'],
            default: 'other'
        },
        fileSize: {
            type: Number, // bytes
            default: 0
        },
        mimeType: String,
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    // AI-generated content references
    generatedFlashcards: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Flashcard'
    }],
    generatedQuizzes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz'
    }],
    // Study time tracking
    studyTime: {
        type: Number, // minutes
        default: 0
    },
    lastStudiedAt: Date
}, { _id: true, timestamps: true });

// ==========================================
// CHAPTER SCHEMA (Middle level)
// ==========================================
const chapterSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Chapter title is required'],
        trim: true,
        maxlength: [200, 'Chapter title cannot exceed 200 characters']
    },
    description: {
        type: String,
        default: ''
    },
    order: {
        type: Number,
        default: 0
    },
    topics: [topicSchema],
    // Progress tracking
    progress: {
        type: Number,
        default: 0, // 0-100 percentage
        min: 0,
        max: 100
    }
}, { _id: true, timestamps: true });

// ==========================================
// SUBJECT SCHEMA (Top level within course)
// ==========================================
const subjectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Subject name is required'],
        trim: true,
        maxlength: [100, 'Subject name cannot exceed 100 characters']
    },
    description: {
        type: String,
        default: ''
    },
    color: {
        type: String,
        default: '#135bec' // Gradia primary blue
    },
    icon: {
        type: String,
        default: 'book' // Icon identifier
    },
    order: {
        type: Number,
        default: 0
    },
    chapters: [chapterSchema],
    // Progress tracking
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    }
}, { _id: true, timestamps: true });

// ==========================================
// MAIN COURSE SCHEMA
// ==========================================
const courseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true,
        maxlength: [200, 'Course title cannot exceed 200 characters']
    },
    description: {
        type: String,
        default: ''
    },
    subjects: [subjectSchema],
    // Overall progress
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    // Activity tracking
    totalStudyTime: {
        type: Number, // minutes
        default: 0
    },
    lastAccessedAt: {
        type: Date,
        default: Date.now
    },
    // Course settings
    isArchived: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
courseSchema.index({ userId: 1, createdAt: -1 });
courseSchema.index({ userId: 1, isArchived: 1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Calculate overall course progress based on completed topics
 */
courseSchema.methods.calculateProgress = function () {
    let totalTopics = 0;
    let completedTopics = 0;

    this.subjects.forEach(subject => {
        subject.chapters.forEach(chapter => {
            chapter.topics.forEach(topic => {
                totalTopics++;
                if (topic.completed) completedTopics++;
            });
            // Update chapter progress
            const chapterTopics = chapter.topics.length;
            const chapterCompleted = chapter.topics.filter(t => t.completed).length;
            chapter.progress = chapterTopics > 0 ? Math.round((chapterCompleted / chapterTopics) * 100) : 0;
        });
        // Update subject progress
        const subjectTopics = subject.chapters.reduce((sum, ch) => sum + ch.topics.length, 0);
        const subjectCompleted = subject.chapters.reduce((sum, ch) =>
            sum + ch.topics.filter(t => t.completed).length, 0);
        subject.progress = subjectTopics > 0 ? Math.round((subjectCompleted / subjectTopics) * 100) : 0;
    });

    // Update overall course progress
    this.progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    return this.progress;
};

/**
 * Get topic by ID (searches through all subjects/chapters)
 * @param {string} topicId - Topic ID
 * @returns {object|null} - Topic object or null
 */
courseSchema.methods.findTopic = function (topicId) {
    for (const subject of this.subjects) {
        for (const chapter of subject.chapters) {
            const topic = chapter.topics.id(topicId);
            if (topic) {
                return {
                    topic,
                    chapter,
                    subject,
                    course: this
                };
            }
        }
    }
    return null;
};

/**
 * Add study time to a topic
 * @param {string} topicId - Topic ID
 * @param {number} minutes - Minutes studied
 */
courseSchema.methods.addStudyTime = function (topicId, minutes) {
    const found = this.findTopic(topicId);
    if (found) {
        found.topic.studyTime = (found.topic.studyTime || 0) + minutes;
        found.topic.lastStudiedAt = new Date();
        this.totalStudyTime = (this.totalStudyTime || 0) + minutes;
        this.lastAccessedAt = new Date();
    }
};

/**
 * Get course summary for dashboard
 * @returns {object} - Course summary
 */
courseSchema.methods.getSummary = function () {
    let totalTopics = 0;
    let completedTopics = 0;
    let totalChapters = 0;

    this.subjects.forEach(subject => {
        subject.chapters.forEach(chapter => {
            totalChapters++;
            totalTopics += chapter.topics.length;
            completedTopics += chapter.topics.filter(t => t.completed).length;
        });
    });

    return {
        id: this._id,
        title: this.title,
        subjectCount: this.subjects.length,
        chapterCount: totalChapters,
        topicCount: totalTopics,
        completedTopics,
        progress: this.progress,
        totalStudyTime: this.totalStudyTime,
        lastAccessedAt: this.lastAccessedAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get all courses for a user with summaries
 * @param {string} userId - User ID
 * @returns {Promise<array>} - Array of course summaries
 */
courseSchema.statics.getUserCourseSummaries = async function (userId) {
    const courses = await this.find({ userId, isArchived: false })
        .sort({ lastAccessedAt: -1 });
    return courses.map(course => course.getSummary());
};

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
