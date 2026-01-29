/**
 * GRADIA - Verification Controller
 * 
 * Student verification for discounted Student plan
 * Handles document submission, review, and approval workflow
 */

const Verification = require('../models/Verification');
const User = require('../models/User');
const { CloudStorageClient, getFilePath, isAllowedFileType, isValidFileSize } = require('../config/storage');
const { cleanupTempFile } = require('../middleware/fileUpload');
const fs = require('fs').promises;

// ==========================================
// USER ENDPOINTS
// ==========================================

/**
 * Submit verification request
 * POST /api/verification/submit
 */
const submitVerification = async (req, res, next) => {
    let tempFilePath = null;

    try {
        const userId = req.user._id;
        const { institutionName, institutionType, studentId, documentType } = req.body;

        // Validate required fields
        if (!institutionName || !documentType) {
            return res.status(400).json({
                success: false,
                error: 'Institution name and document type are required',
                code: 'MISSING_FIELDS'
            });
        }

        // Check if file uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'Verification document is required',
                code: 'NO_FILE'
            });
        }

        tempFilePath = req.file.path;

        // Validate file type and size
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(req.file.mimetype)) {
            await cleanupTempFile(tempFilePath);
            return res.status(400).json({
                success: false,
                error: 'Invalid file type. Allowed: PDF, JPEG, PNG, WebP',
                code: 'INVALID_FILE_TYPE'
            });
        }

        if (!isValidFileSize(req.file.size)) {
            await cleanupTempFile(tempFilePath);
            return res.status(400).json({
                success: false,
                error: 'File size exceeds 10MB limit',
                code: 'FILE_TOO_LARGE'
            });
        }

        // Check for existing pending verification
        const existingVerification = await Verification.findOne({
            userId,
            status: 'pending'
        });

        if (existingVerification) {
            await cleanupTempFile(tempFilePath);
            return res.status(400).json({
                success: false,
                error: 'You already have a pending verification request',
                code: 'PENDING_EXISTS'
            });
        }

        // Upload to Cloud Storage
        let storagePath = null;
        if (CloudStorageClient.isConfigured()) {
            storagePath = getFilePath(userId.toString(), 'verification', req.file.originalname);
            await CloudStorageClient.uploadFromPath(tempFilePath, storagePath, {
                contentType: req.file.mimetype,
                originalFilename: req.file.originalname,
                userId: userId.toString()
            });
        }

        // Create verification record
        const verification = new Verification({
            userId,
            institution: {
                name: institutionName,
                type: institutionType || 'university',
                studentId: studentId || null
            },
            documents: [{
                type: documentType,
                filename: req.file.originalname,
                storagePath: storagePath || `local:${tempFilePath}`,
                fileSize: req.file.size,
                mimeType: req.file.mimetype,
                uploadedAt: new Date()
            }],
            status: 'pending',
            submittedAt: new Date()
        });

        await verification.save();

        // Update user verification status
        await User.findByIdAndUpdate(userId, {
            'verification.status': 'pending',
            'verification.submittedAt': new Date()
        });

        // Cleanup temp file after successful upload
        await cleanupTempFile(tempFilePath);

        res.status(201).json({
            success: true,
            message: 'Verification submitted successfully',
            data: {
                verificationId: verification._id,
                status: verification.status,
                submittedAt: verification.submittedAt
            }
        });
    } catch (error) {
        if (tempFilePath) {
            await cleanupTempFile(tempFilePath);
        }
        next(error);
    }
};

/**
 * Get current user's verification status
 * GET /api/verification/status
 */
const getVerificationStatus = async (req, res, next) => {
    try {
        const userId = req.user._id;

        const verification = await Verification.findOne({ userId })
            .sort({ createdAt: -1 })
            .select('status institution.name documents.type submittedAt reviewedAt reviewNotes');

        if (!verification) {
            return res.json({
                success: true,
                data: {
                    hasVerification: false,
                    status: null
                }
            });
        }

        res.json({
            success: true,
            data: {
                hasVerification: true,
                verificationId: verification._id,
                status: verification.status,
                institution: verification.institution.name,
                documentType: verification.documents[0]?.type,
                submittedAt: verification.submittedAt,
                reviewedAt: verification.reviewedAt,
                reviewNotes: verification.status === 'rejected' ? verification.reviewNotes : null
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Resubmit verification after rejection
 * POST /api/verification/resubmit
 */
const resubmitVerification = async (req, res, next) => {
    let tempFilePath = null;

    try {
        const userId = req.user._id;
        const { institutionName, documentType } = req.body;

        // Check for rejected verification
        const existingVerification = await Verification.findOne({
            userId,
            status: 'rejected'
        });

        if (!existingVerification) {
            return res.status(400).json({
                success: false,
                error: 'No rejected verification found to resubmit',
                code: 'NOT_FOUND'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'New verification document is required',
                code: 'NO_FILE'
            });
        }

        tempFilePath = req.file.path;

        // Upload new document
        let storagePath = null;
        if (CloudStorageClient.isConfigured()) {
            storagePath = getFilePath(userId.toString(), 'verification', req.file.originalname);
            await CloudStorageClient.uploadFromPath(tempFilePath, storagePath, {
                contentType: req.file.mimetype,
                originalFilename: req.file.originalname,
                userId: userId.toString()
            });
        }

        // Update verification
        existingVerification.documents.push({
            type: documentType || existingVerification.documents[0].type,
            filename: req.file.originalname,
            storagePath: storagePath || `local:${tempFilePath}`,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            uploadedAt: new Date()
        });

        if (institutionName) {
            existingVerification.institution.name = institutionName;
        }

        existingVerification.status = 'pending';
        existingVerification.submittedAt = new Date();
        existingVerification.reviewedAt = null;
        existingVerification.reviewedBy = null;
        existingVerification.reviewNotes = null;

        await existingVerification.save();

        // Update user status
        await User.findByIdAndUpdate(userId, {
            'verification.status': 'pending',
            'verification.submittedAt': new Date()
        });

        await cleanupTempFile(tempFilePath);

        res.json({
            success: true,
            message: 'Verification resubmitted successfully',
            data: {
                verificationId: existingVerification._id,
                status: 'pending'
            }
        });
    } catch (error) {
        if (tempFilePath) {
            await cleanupTempFile(tempFilePath);
        }
        next(error);
    }
};

// ==========================================
// ADMIN ENDPOINTS
// ==========================================

/**
 * List pending verifications (Admin only)
 * GET /api/verification/admin/pending
 */
const listPendingVerifications = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [verifications, total] = await Promise.all([
            Verification.find({ status: 'pending' })
                .populate('userId', 'name email')
                .sort({ submittedAt: 1 }) // Oldest first
                .skip(skip)
                .limit(parseInt(limit)),
            Verification.countDocuments({ status: 'pending' })
        ]);

        res.json({
            success: true,
            data: {
                verifications: verifications.map(v => ({
                    id: v._id,
                    user: v.userId,
                    institution: v.institution,
                    documentType: v.documents[v.documents.length - 1]?.type,
                    documentCount: v.documents.length,
                    submittedAt: v.submittedAt
                })),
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
 * Get verification details for review (Admin only)
 * GET /api/verification/admin/:verificationId
 */
const getVerificationDetails = async (req, res, next) => {
    try {
        const { verificationId } = req.params;

        const verification = await Verification.findById(verificationId)
            .populate('userId', 'name email createdAt subscription');

        if (!verification) {
            return res.status(404).json({
                success: false,
                error: 'Verification not found',
                code: 'NOT_FOUND'
            });
        }

        // Generate signed URLs for documents
        const documentsWithUrls = await Promise.all(
            verification.documents.map(async (doc) => {
                let url = null;
                if (CloudStorageClient.isConfigured() && doc.storagePath && !doc.storagePath.startsWith('local:')) {
                    try {
                        url = await CloudStorageClient.getSignedUrl(doc.storagePath, 60);
                    } catch (e) {
                        console.warn('Failed to get signed URL:', e.message);
                    }
                }
                return {
                    type: doc.type,
                    filename: doc.filename,
                    mimeType: doc.mimeType,
                    fileSize: doc.fileSize,
                    uploadedAt: doc.uploadedAt,
                    url
                };
            })
        );

        res.json({
            success: true,
            data: {
                verification: {
                    id: verification._id,
                    user: verification.userId,
                    institution: verification.institution,
                    documents: documentsWithUrls,
                    status: verification.status,
                    submittedAt: verification.submittedAt,
                    reviewHistory: verification.reviewHistory
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Approve verification (Admin only)
 * POST /api/verification/admin/:verificationId/approve
 */
const approveVerification = async (req, res, next) => {
    try {
        const { verificationId } = req.params;
        const { notes } = req.body;
        const adminId = req.user._id;

        const verification = await Verification.findById(verificationId);

        if (!verification) {
            return res.status(404).json({
                success: false,
                error: 'Verification not found',
                code: 'NOT_FOUND'
            });
        }

        if (verification.status !== 'pending') {
            return res.status(400).json({
                success: false,
                error: 'Verification is not pending',
                code: 'NOT_PENDING'
            });
        }

        // Update verification status
        verification.status = 'approved';
        verification.reviewedAt = new Date();
        verification.reviewedBy = adminId;
        verification.reviewNotes = notes || 'Approved';
        verification.reviewHistory.push({
            action: 'approved',
            reviewedBy: adminId,
            reviewedAt: new Date(),
            notes: notes || 'Approved'
        });

        await verification.save();

        // Update user - enable student plan eligibility
        await User.findByIdAndUpdate(verification.userId, {
            'verification.status': 'verified',
            'verification.verifiedAt': new Date(),
            isStudentVerified: true
        });

        res.json({
            success: true,
            message: 'Verification approved successfully',
            data: {
                verificationId: verification._id,
                status: 'approved',
                userId: verification.userId
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Reject verification (Admin only)
 * POST /api/verification/admin/:verificationId/reject
 */
const rejectVerification = async (req, res, next) => {
    try {
        const { verificationId } = req.params;
        const { reason } = req.body;
        const adminId = req.user._id;

        if (!reason) {
            return res.status(400).json({
                success: false,
                error: 'Rejection reason is required',
                code: 'MISSING_REASON'
            });
        }

        const verification = await Verification.findById(verificationId);

        if (!verification) {
            return res.status(404).json({
                success: false,
                error: 'Verification not found',
                code: 'NOT_FOUND'
            });
        }

        if (verification.status !== 'pending') {
            return res.status(400).json({
                success: false,
                error: 'Verification is not pending',
                code: 'NOT_PENDING'
            });
        }

        // Update verification status
        verification.status = 'rejected';
        verification.reviewedAt = new Date();
        verification.reviewedBy = adminId;
        verification.reviewNotes = reason;
        verification.reviewHistory.push({
            action: 'rejected',
            reviewedBy: adminId,
            reviewedAt: new Date(),
            notes: reason
        });

        await verification.save();

        // Update user
        await User.findByIdAndUpdate(verification.userId, {
            'verification.status': 'rejected'
        });

        res.json({
            success: true,
            message: 'Verification rejected',
            data: {
                verificationId: verification._id,
                status: 'rejected',
                reason
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get verification statistics (Admin only)
 * GET /api/verification/admin/stats
 */
const getVerificationStats = async (req, res, next) => {
    try {
        const stats = await Verification.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const statsMap = {
            pending: 0,
            approved: 0,
            rejected: 0
        };

        stats.forEach(s => {
            statsMap[s._id] = s.count;
        });

        // Get recent submissions
        const recentCount = await Verification.countDocuments({
            submittedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        });

        res.json({
            success: true,
            data: {
                stats: statsMap,
                total: statsMap.pending + statsMap.approved + statsMap.rejected,
                recentSubmissions: recentCount
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    // User endpoints
    submitVerification,
    getVerificationStatus,
    resubmitVerification,
    // Admin endpoints
    listPendingVerifications,
    getVerificationDetails,
    approveVerification,
    rejectVerification,
    getVerificationStats
};
