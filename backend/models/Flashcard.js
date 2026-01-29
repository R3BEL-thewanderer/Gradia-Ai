/**
 * GRADIA - Flashcard Model
 * 
 * AI-generated flashcards with spaced repetition tracking
 * Generated via Gemini 2.5 Pro model
 */

const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // ASSOCIATION WITH COURSE
    // ==========================================
    topicId: {
        type: mongoose.Schema.Types.ObjectId,
        index: true
    },
    topicTitle: String,
    subjectName: String,
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },

    // ==========================================
    // FLASHCARD CONTENT
    // ==========================================
    front: {
        type: String,
        required: [true, 'Flashcard front (question) is required'],
        maxlength: [1000, 'Question cannot exceed 1000 characters']
    },
    back: {
        type: String,
        required: [true, 'Flashcard back (answer) is required'],
        maxlength: [2000, 'Answer cannot exceed 2000 characters']
    },

    // Optional hint
    hint: String,

    // ==========================================
    // DIFFICULTY & MASTERY
    // ==========================================
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    masteryLevel: {
        type: String,
        enum: ['new', 'learning', 'reviewing', 'mastered'],
        default: 'new'
    },

    // ==========================================
    // SPACED REPETITION DATA
    // ==========================================
    // Number of times reviewed
    reviewCount: {
        type: Number,
        default: 0
    },
    // Correct answers count
    correctCount: {
        type: Number,
        default: 0
    },
    // Last review date
    lastReviewedAt: Date,
    // Next scheduled review
    nextReviewAt: Date,
    // Ease factor for spaced repetition (SM-2 algorithm)
    easeFactor: {
        type: Number,
        default: 2.5,
        min: 1.3
    },
    // Interval in days until next review
    interval: {
        type: Number,
        default: 1
    },

    // ==========================================
    // GENERATION INFO
    // ==========================================
    // Was this AI-generated?
    isAIGenerated: {
        type: Boolean,
        default: true
    },
    // Generation batch ID (flashcards generated together)
    batchId: String,

    // ==========================================
    // TAGS
    // ==========================================
    tags: [{
        type: String,
        trim: true
    }],

    // ==========================================
    // STATUS
    // ==========================================
    isArchived: {
        type: Boolean,
        default: false
    },
    isFavorite: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
flashcardSchema.index({ userId: 1, topicId: 1 });
flashcardSchema.index({ userId: 1, masteryLevel: 1 });
flashcardSchema.index({ userId: 1, nextReviewAt: 1 });
flashcardSchema.index({ userId: 1, batchId: 1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Record a review and update spaced repetition data
 * Uses simplified SM-2 algorithm
 * 
 * @param {number} quality - Quality of response (0-5)
 *   0-2: incorrect, needs more work
 *   3: correct with difficulty
 *   4: correct with some hesitation
 *   5: perfect recall
 */
flashcardSchema.methods.recordReview = function (quality) {
    this.reviewCount++;
    this.lastReviewedAt = new Date();

    if (quality >= 3) {
        this.correctCount++;

        // Update interval
        if (this.interval === 1) {
            this.interval = 6;
        } else {
            this.interval = Math.round(this.interval * this.easeFactor);
        }

        // Update ease factor
        this.easeFactor = Math.max(1.3, this.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
    } else {
        // Incorrect - reset interval
        this.interval = 1;
    }

    // Set next review date
    this.nextReviewAt = new Date(Date.now() + this.interval * 24 * 60 * 60 * 1000);

    // Update mastery level
    if (this.reviewCount >= 5 && this.correctCount / this.reviewCount >= 0.9) {
        this.masteryLevel = 'mastered';
    } else if (this.reviewCount >= 3 && this.correctCount / this.reviewCount >= 0.7) {
        this.masteryLevel = 'reviewing';
    } else if (this.reviewCount >= 1) {
        this.masteryLevel = 'learning';
    }
};

/**
 * Get accuracy percentage
 * @returns {number}
 */
flashcardSchema.methods.getAccuracy = function () {
    if (this.reviewCount === 0) return 0;
    return Math.round((this.correctCount / this.reviewCount) * 100);
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get flashcards due for review
 * @param {string} userId - User ID
 * @param {number} limit - Max number to return
 * @returns {Promise<array>}
 */
flashcardSchema.statics.getDueForReview = async function (userId, limit = 20) {
    return this.find({
        userId,
        isArchived: false,
        $or: [
            { nextReviewAt: { $lte: new Date() } },
            { lastReviewedAt: null }
        ]
    })
        .sort({ nextReviewAt: 1 })
        .limit(limit);
};

/**
 * Get flashcard statistics for user
 * @param {string} userId - User ID
 * @returns {Promise<object>}
 */
flashcardSchema.statics.getStats = async function (userId) {
    const [stats] = await this.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), isArchived: false } },
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                new: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'new'] }, 1, 0] } },
                learning: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'learning'] }, 1, 0] } },
                reviewing: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'reviewing'] }, 1, 0] } },
                mastered: { $sum: { $cond: [{ $eq: ['$masteryLevel', 'mastered'] }, 1, 0] } }
            }
        }
    ]);

    return stats || { total: 0, new: 0, learning: 0, reviewing: 0, mastered: 0 };
};

/**
 * Get flashcards by topic
 * @param {string} userId - User ID
 * @param {string} topicId - Topic ID
 * @returns {Promise<array>}
 */
flashcardSchema.statics.getByTopic = async function (userId, topicId) {
    return this.find({
        userId,
        topicId,
        isArchived: false
    }).sort({ createdAt: -1 });
};

const Flashcard = mongoose.model('Flashcard', flashcardSchema);

module.exports = Flashcard;
