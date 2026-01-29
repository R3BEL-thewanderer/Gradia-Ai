/**
 * GRADIA - Verification Model
 * 
 * Student verification documents and status
 * Required for Student Plan (₹399) access
 */

const mongoose = require('mongoose');

// ==========================================
// DOCUMENT SCHEMA
// ==========================================
const verificationDocSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['studentId', 'bonafide', 'selfie'],
        required: true
    },
    // Cloud Storage path
    storagePath: {
        type: String,
        required: true // gs://gradia-user-uploads/users/{userId}/verification/...
    },
    filename: String,
    fileSize: Number, // bytes
    mimeType: String,
    uploadedAt: {
        type: Date,
        default: Date.now
    }
}, { _id: true });

// ==========================================
// MAIN VERIFICATION SCHEMA
// ==========================================
const verificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // VERIFICATION TYPE
    // ==========================================
    type: {
        type: String,
        enum: ['student', 'educator'], // Future: educator verification
        default: 'student'
    },

    // ==========================================
    // DOCUMENTS
    // ==========================================
    documents: [verificationDocSchema],

    // ==========================================
    // STATUS
    // ==========================================
    status: {
        type: String,
        enum: ['pending', 'under_review', 'approved', 'rejected', 'expired'],
        default: 'pending',
        index: true
    },

    // ==========================================
    // INSTITUTION DETAILS (extracted during review)
    // ==========================================
    institutionName: String,
    institutionType: {
        type: String,
        enum: ['school', 'college', 'university', 'other']
    },
    studentName: String, // Name on the ID
    enrollmentYear: Number,

    // ==========================================
    // ADMIN REVIEW
    // ==========================================
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    reviewNotes: String,
    reviewedAt: Date,

    // Rejection reason (if rejected)
    rejectionReason: {
        type: String,
        enum: [
            'invalid_document',
            'expired_document',
            'unreadable',
            'mismatch_name',
            'fake_document',
            'incomplete',
            'other'
        ]
    },
    rejectionDetails: String,

    // ==========================================
    // DATES
    // ==========================================
    submittedAt: {
        type: Date,
        default: Date.now
    },
    expiryDate: Date, // Verification valid for 1 year after approval

    // ==========================================
    // RESUBMISSION
    // ==========================================
    resubmissionCount: {
        type: Number,
        default: 0
    },
    previousSubmissions: [{
        status: String,
        reviewedAt: Date,
        rejectionReason: String
    }]
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
verificationSchema.index({ userId: 1, status: 1 });
verificationSchema.index({ status: 1, submittedAt: 1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Check if all required documents are uploaded
 * @returns {object} - Status of each document type
 */
verificationSchema.methods.getDocumentStatus = function () {
    const required = ['studentId', 'bonafide', 'selfie'];
    const uploaded = this.documents.map(d => d.type);

    return {
        studentId: uploaded.includes('studentId'),
        bonafide: uploaded.includes('bonafide'),
        selfie: uploaded.includes('selfie'),
        isComplete: required.every(r => uploaded.includes(r))
    };
};

/**
 * Approve the verification
 * @param {string} adminId - Admin who approved
 * @param {string} notes - Review notes
 */
verificationSchema.methods.approve = function (adminId, notes = '') {
    this.status = 'approved';
    this.reviewedBy = adminId;
    this.reviewNotes = notes;
    this.reviewedAt = new Date();

    // Set expiry date to 1 year from now
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 1);
    this.expiryDate = expiry;
};

/**
 * Reject the verification
 * @param {string} adminId - Admin who rejected
 * @param {string} reason - Rejection reason code
 * @param {string} details - Additional details
 */
verificationSchema.methods.reject = function (adminId, reason, details = '') {
    // Store previous submission
    this.previousSubmissions.push({
        status: this.status,
        reviewedAt: new Date(),
        rejectionReason: reason
    });

    this.status = 'rejected';
    this.reviewedBy = adminId;
    this.rejectionReason = reason;
    this.rejectionDetails = details;
    this.reviewedAt = new Date();
};

/**
 * Check if verification is expired
 * @returns {boolean}
 */
verificationSchema.methods.isExpired = function () {
    if (!this.expiryDate) return false;
    return new Date() > this.expiryDate;
};

/**
 * Prepare for resubmission
 */
verificationSchema.methods.prepareResubmission = function () {
    this.status = 'pending';
    this.documents = [];
    this.resubmissionCount++;
    this.reviewedBy = undefined;
    this.reviewNotes = undefined;
    this.reviewedAt = undefined;
    this.rejectionReason = undefined;
    this.rejectionDetails = undefined;
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get pending verifications (for admin dashboard)
 * @param {number} limit - Max number to return
 * @returns {Promise<array>}
 */
verificationSchema.statics.getPending = async function (limit = 50) {
    return this.find({ status: 'pending' })
        .populate('userId', 'name email')
        .sort({ submittedAt: 1 })
        .limit(limit);
};

/**
 * Get verification stats (for admin dashboard)
 * @returns {Promise<object>}
 */
verificationSchema.statics.getStats = async function () {
    const [stats] = await this.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
                approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
                rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } }
            }
        }
    ]);

    // Calculate average review time for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [timeStats] = await this.aggregate([
        {
            $match: {
                status: { $in: ['approved', 'rejected'] },
                reviewedAt: { $gte: thirtyDaysAgo }
            }
        },
        {
            $project: {
                reviewTime: { $subtract: ['$reviewedAt', '$submittedAt'] }
            }
        },
        {
            $group: {
                _id: null,
                avgReviewTime: { $avg: '$reviewTime' }
            }
        }
    ]);

    return {
        ...stats || { total: 0, pending: 0, approved: 0, rejected: 0 },
        avgReviewTimeHours: timeStats?.avgReviewTime
            ? Math.round(timeStats.avgReviewTime / (1000 * 60 * 60))
            : null
    };
};

/**
 * Get user's verification status
 * @param {string} userId - User ID
 * @returns {Promise<object|null>}
 */
verificationSchema.statics.getUserStatus = async function (userId) {
    return this.findOne({ userId })
        .sort({ createdAt: -1 });
};

const Verification = mongoose.model('Verification', verificationSchema);

module.exports = Verification;
