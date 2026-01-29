/**
 * GRADIA - Admin Model
 * 
 * Administrator accounts for platform management
 * Features: verification review, user management, analytics access
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const adminSchema = new mongoose.Schema({
    // ==========================================
    // AUTHENTICATION
    // ==========================================
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false
    },

    // ==========================================
    // PROFILE
    // ==========================================
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    profilePicture: String,

    // ==========================================
    // ROLE & PERMISSIONS
    // ==========================================
    role: {
        type: String,
        enum: ['super_admin', 'admin', 'moderator', 'support'],
        default: 'moderator'
    },
    permissions: {
        // Verification management
        approveVerifications: { type: Boolean, default: false },
        rejectVerifications: { type: Boolean, default: false },

        // User management
        viewUsers: { type: Boolean, default: true },
        editUsers: { type: Boolean, default: false },
        suspendUsers: { type: Boolean, default: false },
        deleteUsers: { type: Boolean, default: false },

        // Content management
        manageContent: { type: Boolean, default: false },

        // Analytics
        viewAnalytics: { type: Boolean, default: true },

        // Financial
        viewFinancials: { type: Boolean, default: false },
        processRefunds: { type: Boolean, default: false },

        // Admin management (super_admin only)
        manageAdmins: { type: Boolean, default: false }
    },

    // ==========================================
    // STATUS
    // ==========================================
    isActive: {
        type: Boolean,
        default: true
    },

    // ==========================================
    // ACTIVITY
    // ==========================================
    lastLoginAt: Date,
    lastActionAt: Date,

    // Login tracking
    loginHistory: [{
        loginAt: Date,
        ipAddress: String,
        userAgent: String
    }],

    // Action log (last 100 actions)
    actionLog: [{
        action: String,
        targetType: String, // 'user', 'verification', 'payment', etc.
        targetId: mongoose.Schema.Types.ObjectId,
        details: String,
        performedAt: { type: Date, default: Date.now }
    }],

    // ==========================================
    // TWO-FACTOR AUTH (Future)
    // ==========================================
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false }
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
adminSchema.index({ email: 1 });
adminSchema.index({ role: 1, isActive: 1 });

// ==========================================
// PRE-SAVE MIDDLEWARE
// ==========================================
adminSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Compare password
 * @param {string} candidatePassword - Password to compare
 * @returns {Promise<boolean>}
 */
adminSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Check if admin has a specific permission
 * @param {string} permission - Permission key
 * @returns {boolean}
 */
adminSchema.methods.hasPermission = function (permission) {
    // Super admin has all permissions
    if (this.role === 'super_admin') return true;
    return this.permissions[permission] === true;
};

/**
 * Log an action
 * @param {string} action - Action description
 * @param {string} targetType - Type of target (user, verification, etc.)
 * @param {string} targetId - ID of target
 * @param {string} details - Additional details
 */
adminSchema.methods.logAction = function (action, targetType, targetId, details = '') {
    // Keep only last 100 actions
    if (this.actionLog.length >= 100) {
        this.actionLog.shift();
    }

    this.actionLog.push({
        action,
        targetType,
        targetId,
        details,
        performedAt: new Date()
    });

    this.lastActionAt = new Date();
};

/**
 * Record login
 * @param {string} ipAddress - IP address
 * @param {string} userAgent - User agent string
 */
adminSchema.methods.recordLogin = function (ipAddress, userAgent) {
    // Keep only last 50 logins
    if (this.loginHistory.length >= 50) {
        this.loginHistory.shift();
    }

    this.loginHistory.push({
        loginAt: new Date(),
        ipAddress,
        userAgent
    });

    this.lastLoginAt = new Date();
};

/**
 * Get public profile (exclude sensitive fields)
 * @returns {object}
 */
adminSchema.methods.toPublicJSON = function () {
    return {
        id: this._id,
        email: this.email,
        name: this.name,
        profilePicture: this.profilePicture,
        role: this.role,
        permissions: this.permissions,
        isActive: this.isActive,
        lastLoginAt: this.lastLoginAt,
        createdAt: this.createdAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Find admin by email
 * @param {string} email - Admin email
 * @returns {Promise<Admin>}
 */
adminSchema.statics.findByEmail = function (email) {
    return this.findOne({ email: email.toLowerCase() });
};

/**
 * Get all active admins
 * @returns {Promise<array>}
 */
adminSchema.statics.getActiveAdmins = async function () {
    const admins = await this.find({ isActive: true }).sort({ role: 1, name: 1 });
    return admins.map(a => a.toPublicJSON());
};

/**
 * Set role-based default permissions
 * @param {string} role - Admin role
 * @returns {object} - Default permissions for role
 */
adminSchema.statics.getDefaultPermissions = function (role) {
    const permissions = {
        super_admin: {
            approveVerifications: true,
            rejectVerifications: true,
            viewUsers: true,
            editUsers: true,
            suspendUsers: true,
            deleteUsers: true,
            manageContent: true,
            viewAnalytics: true,
            viewFinancials: true,
            processRefunds: true,
            manageAdmins: true
        },
        admin: {
            approveVerifications: true,
            rejectVerifications: true,
            viewUsers: true,
            editUsers: true,
            suspendUsers: true,
            deleteUsers: false,
            manageContent: true,
            viewAnalytics: true,
            viewFinancials: true,
            processRefunds: true,
            manageAdmins: false
        },
        moderator: {
            approveVerifications: true,
            rejectVerifications: true,
            viewUsers: true,
            editUsers: false,
            suspendUsers: false,
            deleteUsers: false,
            manageContent: false,
            viewAnalytics: true,
            viewFinancials: false,
            processRefunds: false,
            manageAdmins: false
        },
        support: {
            approveVerifications: false,
            rejectVerifications: false,
            viewUsers: true,
            editUsers: false,
            suspendUsers: false,
            deleteUsers: false,
            manageContent: false,
            viewAnalytics: false,
            viewFinancials: false,
            processRefunds: false,
            manageAdmins: false
        }
    };

    return permissions[role] || permissions.support;
};

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;
