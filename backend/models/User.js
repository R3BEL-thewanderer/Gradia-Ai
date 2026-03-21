/**
 * GRADIA - User Model
 * 
 * Schema for user accounts including:
 * - Authentication credentials
 * - Profile information
 * - Subscription details
 * - AI usage tracking
 * - Verification status
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    // ==========================================
    // AUTHENTICATION FIELDS
    // ==========================================
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: {
        type: String,
        required: function () {
            return !this.googleId; // Password required only if not Google OAuth
        },
        minlength: [8, 'Password must be at least 8 characters'],
        select: false // Don't include password in queries by default
    },
    googleId: {
        type: String,
        sparse: true, // Allow null/undefined, but unique if present
        unique: true
    },

    // ==========================================
    // PROFILE INFORMATION
    // ==========================================
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    profilePicture: {
        type: String,
        default: null // Cloud Storage URL when uploaded
    },
    educationLevel: {
        type: String,
        enum: ['high_school', 'undergraduate', 'postgraduate', 'professional', 'other'],
        default: 'high_school'
    },
    goals: [{
        type: String,
        trim: true
    }],
    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer_not_to_say'],
        default: 'prefer_not_to_say'
    },

    // ==========================================
    // ONBOARDING STATUS
    // ==========================================
    onboardingCompleted: {
        type: Boolean,
        default: false
    },
    onboardingStep: {
        type: Number,
        default: 0, // 0: not started, 1: profile, 2: goals, 3: courses, 4: complete
        min: 0,
        max: 4
    },

    // ==========================================
    // SUBSCRIPTION DETAILS
    // ==========================================
    subscription: {
        plan: {
            type: String,
            enum: ['free', 'pro', 'student', 'elite'],
            default: 'free'
        },
        status: {
            type: String,
            enum: ['active', 'expired', 'cancelled', 'pending'],
            default: 'active'
        },
        startDate: {
            type: Date,
            default: null
        },
        endDate: {
            type: Date,
            default: null
        },
        razorpayPaymentId: String,
        razorpayOrderId: String,
        razorpaySubscriptionId: String,
        autoRenew: {
            type: Boolean,
            default: false
        }
    },

    // ==========================================
    // STUDENT VERIFICATION
    // ==========================================
    verification: {
        isVerified: {
            type: Boolean,
            default: false
        },
        verifiedAt: Date,
        expiryDate: Date, // Verification expires after 1 year
        verificationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Verification'
        }
    },

    // ==========================================
    // AI USAGE TRACKING (Rate Limiting)
    // ==========================================
    aiUsage: {
        chat: {
            daily: { type: Number, default: 0 },
            resetDate: { type: Date, default: Date.now }
        },
        flashcards: {
            daily: { type: Number, default: 0 },
            weekly: { type: Number, default: 0 },
            resetDate: { type: Date, default: Date.now },
            weeklyResetDate: { type: Date, default: Date.now }
        },
        quizzes: {
            daily: { type: Number, default: 0 },
            resetDate: { type: Date, default: Date.now }
        },
        mindmaps: {
            daily: { type: Number, default: 0 },
            weekly: { type: Number, default: 0 },
            resetDate: { type: Date, default: Date.now },
            weeklyResetDate: { type: Date, default: Date.now }
        },
        reports: {
            weekly: { type: Number, default: 0 },
            resetDate: { type: Date, default: Date.now }
        }
    },

    // ==========================================
    // ACTIVITY TRACKING
    // ==========================================
    stats: {
        totalStudyTime: { type: Number, default: 0 }, // in minutes
        tasksCompleted: { type: Number, default: 0 },
        quizzesTaken: { type: Number, default: 0 },
        flashcardsStudied: { type: Number, default: 0 },
        avgQuizScore: { type: Number, default: 0 }
    },

    // ==========================================
    // TIMESTAMPS
    // ==========================================
    lastLoginAt: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true // Automatically manage createdAt and updatedAt
});

// ==========================================
// INDEXES
// ==========================================
// userSchema.index({ email: 1 }); // Removed: duplicate of unique: true
// userSchema.index({ googleId: 1 }, { sparse: true }); // Removed: duplicate
userSchema.index({ 'subscription.plan': 1 });
userSchema.index({ 'subscription.status': 1 });

// ==========================================
// PRE-SAVE MIDDLEWARE
// ==========================================
// Hash password before saving
userSchema.pre('save', async function (next) {
    // Only hash password if it's modified or new
    if (!this.isModified('password')) return next();

    // Skip if no password (Google OAuth users)
    if (!this.password) return next();

    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Update updatedAt on every save
userSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Compare password with hashed password
 * @param {string} candidatePassword - Password to compare
 * @returns {Promise<boolean>} - True if password matches
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Check if user's subscription is active
 * @returns {boolean}
 */
userSchema.methods.hasActiveSubscription = function () {
    if (this.subscription.plan === 'free') return true;
    return this.subscription.status === 'active' &&
        (!this.subscription.endDate || this.subscription.endDate > new Date());
};

/**
 * Get user's rate limits based on subscription
 * @returns {object} - Rate limits for each feature
 */
userSchema.methods.getRateLimits = function () {
    const limits = {
        free: {
            chat: 10,
            flashcards: 0.29, // ~2 per week
            quizzes: 0,
            mindmaps: 0.14 // ~1 per week
        },
        pro: {
            chat: 50,
            flashcards: 5,
            quizzes: 3,
            mindmaps: 2
        },
        student: {
            chat: 150,
            flashcards: 15,
            quizzes: 8,
            mindmaps: 5
        },
        elite: {
            chat: 150,
            flashcards: 15,
            quizzes: 8,
            mindmaps: 5
        }
    };
    return limits[this.subscription.plan] || limits.free;
};

/**
 * Reset daily/weekly usage counters if needed
 */
userSchema.methods.resetUsageIfNeeded = function () {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Check each feature and reset if needed
    ['chat', 'quizzes'].forEach(feature => {
        if (this.aiUsage[feature].resetDate < today) {
            this.aiUsage[feature].daily = 0;
            this.aiUsage[feature].resetDate = today;
        }
    });

    // Check weekly resets for flashcards and mindmaps
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    ['flashcards', 'mindmaps'].forEach(feature => {
        if (this.aiUsage[feature].resetDate < today) {
            this.aiUsage[feature].daily = 0;
            this.aiUsage[feature].resetDate = today;
        }
        if (this.aiUsage[feature].weeklyResetDate < weekAgo) {
            this.aiUsage[feature].weekly = 0;
            this.aiUsage[feature].weeklyResetDate = now;
        }
    });
};

/**
 * Get public profile (exclude sensitive fields)
 * @returns {object} - Public user data
 */
userSchema.methods.toPublicJSON = function () {
    return {
        id: this._id,
        email: this.email,
        name: this.name,
        profilePicture: this.profilePicture,
        educationLevel: this.educationLevel,
        subscription: {
            plan: this.subscription.plan,
            status: this.subscription.status
        },
        onboardingCompleted: this.onboardingCompleted,
        verification: {
            isVerified: this.verification.isVerified
        },
        stats: this.stats,
        gender: this.gender,
        isOAuth: !!this.googleId,
        createdAt: this.createdAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Find user by email
 * @param {string} email - User email
 * @returns {Promise<User>}
 */
userSchema.statics.findByEmail = function (email) {
    return this.findOne({ email: email.toLowerCase() });
};

/**
 * Find user by Google ID
 * @param {string} googleId - Google OAuth ID
 * @returns {Promise<User>}
 */
userSchema.statics.findByGoogleId = function (googleId) {
    return this.findOne({ googleId });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
