/**
 * GRADIA - Quiz Model
 * 
 * AI-generated quizzes with scoring and performance tracking
 * Generated via Gemini 2.5 Pro model
 */

const mongoose = require('mongoose');

// ==========================================
// QUESTION SCHEMA
// ==========================================
const questionSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['multiple_choice', 'true_false', 'short_answer'],
        required: true
    },
    question: {
        type: String,
        required: true
    },
    // For multiple choice and true/false
    options: [{
        type: String
    }],
    // Index of correct answer (for MC/TF)
    correctAnswer: {
        type: mongoose.Schema.Types.Mixed, // Number for MC/TF, String for short answer
        required: true
    },
    // Explanation for the correct answer
    explanation: String,
    // Points for this question
    points: {
        type: Number,
        default: 1
    },
    // User's answer
    userAnswer: mongoose.Schema.Types.Mixed,
    // Was the user correct?
    isCorrect: Boolean,
    // Time spent on this question (seconds)
    timeSpent: {
        type: Number,
        default: 0
    }
}, { _id: true });

// ==========================================
// MAIN QUIZ SCHEMA
// ==========================================
const quizSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // QUIZ INFO
    // ==========================================
    title: {
        type: String,
        required: true
    },
    description: String,

    // ==========================================
    // ASSOCIATION
    // ==========================================
    topicId: {
        type: mongoose.Schema.Types.ObjectId,
        index: true
    },
    topicTitle: String,
    subject: String,
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },

    // ==========================================
    // QUIZ CONFIG
    // ==========================================
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    questionTypes: [{
        type: String,
        enum: ['multiple_choice', 'true_false', 'short_answer']
    }],
    // Time limit in minutes (0 = no limit)
    timeLimit: {
        type: Number,
        default: 0
    },
    // Show correct answers immediately after each question?
    instantFeedback: {
        type: Boolean,
        default: false
    },

    // ==========================================
    // QUESTIONS
    // ==========================================
    questions: [questionSchema],

    // ==========================================
    // QUIZ STATE
    // ==========================================
    status: {
        type: String,
        enum: ['not_started', 'in_progress', 'completed', 'abandoned'],
        default: 'not_started'
    },

    // ==========================================
    // RESULTS
    // ==========================================
    // Score out of 100
    score: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    // Points earned
    earnedPoints: {
        type: Number,
        default: 0
    },
    // Total possible points
    totalPoints: {
        type: Number,
        default: 0
    },
    // Number of correct answers
    correctAnswers: {
        type: Number,
        default: 0
    },
    // Time spent (seconds)
    timeSpent: {
        type: Number,
        default: 0
    },

    // ==========================================
    // TIMESTAMPS
    // ==========================================
    startedAt: Date,
    completedAt: Date,

    // ==========================================
    // AI GENERATION INFO
    // ==========================================
    isAIGenerated: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
quizSchema.index({ userId: 1, topicId: 1 });
quizSchema.index({ userId: 1, status: 1 });
quizSchema.index({ userId: 1, completedAt: -1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Start the quiz
 */
quizSchema.methods.start = function () {
    this.status = 'in_progress';
    this.startedAt = new Date();

    // Calculate total points
    this.totalPoints = this.questions.reduce((sum, q) => sum + (q.points || 1), 0);
};

/**
 * Submit an answer for a question
 * @param {number} questionIndex - Index of the question
 * @param {any} answer - User's answer
 */
quizSchema.methods.submitAnswer = function (questionIndex, answer) {
    const question = this.questions[questionIndex];
    if (!question) return;

    question.userAnswer = answer;

    // Check if correct
    if (question.type === 'short_answer') {
        // For short answer, do a case-insensitive comparison
        question.isCorrect = String(answer).toLowerCase().trim() ===
            String(question.correctAnswer).toLowerCase().trim();
    } else {
        question.isCorrect = answer === question.correctAnswer;
    }
};

/**
 * Complete the quiz and calculate score
 */
quizSchema.methods.complete = function () {
    this.status = 'completed';
    this.completedAt = new Date();

    // Calculate time spent
    if (this.startedAt) {
        this.timeSpent = Math.floor((this.completedAt - this.startedAt) / 1000);
    }

    // Calculate score
    let earnedPoints = 0;
    let correctCount = 0;

    this.questions.forEach(q => {
        if (q.isCorrect) {
            earnedPoints += q.points || 1;
            correctCount++;
        }
    });

    this.earnedPoints = earnedPoints;
    this.correctAnswers = correctCount;
    this.score = this.totalPoints > 0
        ? Math.round((earnedPoints / this.totalPoints) * 100)
        : 0;
};

/**
 * Get quiz summary
 * @returns {object}
 */
quizSchema.methods.getSummary = function () {
    return {
        id: this._id,
        title: this.title,
        topicTitle: this.topicTitle,
        subject: this.subject,
        difficulty: this.difficulty,
        questionCount: this.questions.length,
        status: this.status,
        score: this.score,
        correctAnswers: this.correctAnswers,
        timeSpent: this.timeSpent,
        completedAt: this.completedAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get quiz history for a user
 * @param {string} userId - User ID
 * @param {number} limit - Max number to return
 * @returns {Promise<array>}
 */
quizSchema.statics.getHistory = async function (userId, limit = 20) {
    const quizzes = await this.find({
        userId,
        status: 'completed'
    })
        .select('title topicTitle subject difficulty questions score correctAnswers timeSpent completedAt')
        .sort({ completedAt: -1 })
        .limit(limit);

    return quizzes.map(q => ({
        ...q.getSummary(),
        questionCount: q.questions.length
    }));
};

/**
 * Get performance stats by topic
 * @param {string} userId - User ID
 * @param {string} topicId - Topic ID
 * @returns {Promise<object>}
 */
quizSchema.statics.getTopicStats = async function (userId, topicId) {
    const [stats] = await this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                topicId: new mongoose.Types.ObjectId(topicId),
                status: 'completed'
            }
        },
        {
            $group: {
                _id: null,
                totalQuizzes: { $sum: 1 },
                avgScore: { $avg: '$score' },
                totalTime: { $sum: '$timeSpent' },
                bestScore: { $max: '$score' },
                lastTaken: { $max: '$completedAt' }
            }
        }
    ]);

    return stats || { totalQuizzes: 0, avgScore: 0, totalTime: 0, bestScore: 0, lastTaken: null };
};

/**
 * Get overall quiz stats for user
 * @param {string} userId - User ID
 * @returns {Promise<object>}
 */
quizSchema.statics.getUserStats = async function (userId) {
    const [stats] = await this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                status: 'completed'
            }
        },
        {
            $group: {
                _id: null,
                totalQuizzes: { $sum: 1 },
                avgScore: { $avg: '$score' },
                totalQuestions: { $sum: { $size: '$questions' } },
                totalCorrect: { $sum: '$correctAnswers' },
                totalTime: { $sum: '$timeSpent' }
            }
        }
    ]);

    return stats || {
        totalQuizzes: 0,
        avgScore: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        totalTime: 0
    };
};

const Quiz = mongoose.model('Quiz', quizSchema);

module.exports = Quiz;
