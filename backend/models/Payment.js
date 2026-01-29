/**
 * GRADIA - Payment Model
 * 
 * Razorpay payment transaction records
 * Plans: Free (₹0), Pro (₹249), Student (₹399), Elite (₹499)
 */

const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // RAZORPAY DETAILS
    // ==========================================
    razorpayOrderId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    razorpayPaymentId: {
        type: String,
        sparse: true,
        unique: true
    },
    razorpaySignature: String,

    // ==========================================
    // PLAN DETAILS
    // ==========================================
    plan: {
        type: String,
        enum: ['pro', 'student', 'elite'],
        required: true
    },
    planDuration: {
        type: String,
        enum: ['monthly', 'quarterly', 'yearly'],
        default: 'monthly'
    },

    // ==========================================
    // AMOUNT
    // ==========================================
    amount: {
        type: Number, // in paise (₹249 = 24900 paise)
        required: true
    },
    currency: {
        type: String,
        default: 'INR'
    },
    // Discount applied (if any)
    discount: {
        code: String,
        amount: Number, // in paise
        percentage: Number
    },
    // Final amount after discount
    finalAmount: Number,

    // ==========================================
    // PAYMENT STATUS
    // ==========================================
    status: {
        type: String,
        enum: ['created', 'authorized', 'captured', 'failed', 'refunded'],
        default: 'created',
        index: true
    },

    // ==========================================
    // PAYMENT METHOD
    // ==========================================
    paymentMethod: {
        type: String,
        enum: ['card', 'upi', 'netbanking', 'wallet', 'emi', 'other']
    },
    // Additional method details
    methodDetails: {
        bank: String,
        wallet: String,
        cardNetwork: String, // Visa, Mastercard, etc.
        cardLast4: String
    },

    // ==========================================
    // SUBSCRIPTION PERIOD
    // ==========================================
    subscriptionStart: Date,
    subscriptionEnd: Date,

    // ==========================================
    // INVOICE
    // ==========================================
    invoiceId: String,
    invoiceUrl: String, // Cloud Storage URL

    // ==========================================
    // ERRORS
    // ==========================================
    failureReason: String,
    failureCode: String,

    // ==========================================
    // REFUND (if applicable)
    // ==========================================
    refund: {
        refundId: String,
        amount: Number,
        reason: String,
        status: {
            type: String,
            enum: ['pending', 'processed', 'failed']
        },
        processedAt: Date
    },

    // ==========================================
    // TIMESTAMPS
    // ==========================================
    createdAt: {
        type: Date,
        default: Date.now
    },
    capturedAt: Date,
    completedAt: Date
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
paymentSchema.index({ userId: 1, status: 1 });
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ razorpayPaymentId: 1 }, { sparse: true });

// ==========================================
// PLAN PRICES (in paise)
// ==========================================
paymentSchema.statics.PLAN_PRICES = {
    pro: {
        monthly: 24900,  // ₹249
        quarterly: 69900, // ₹699 (₹233/month)
        yearly: 249900   // ₹2499 (₹208/month)
    },
    student: {
        monthly: 39900,  // ₹399
        quarterly: 109900, // ₹1099 (₹366/month)
        yearly: 399900   // ₹3999 (₹333/month)
    },
    elite: {
        monthly: 49900,  // ₹499
        quarterly: 139900, // ₹1399 (₹466/month)
        yearly: 499900   // ₹4999 (₹416/month)
    }
};

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Mark payment as captured/successful
 * @param {string} paymentId - Razorpay payment ID
 * @param {string} signature - Razorpay signature
 * @param {object} methodDetails - Payment method details
 */
paymentSchema.methods.capture = function (paymentId, signature, methodDetails = {}) {
    this.razorpayPaymentId = paymentId;
    this.razorpaySignature = signature;
    this.status = 'captured';
    this.capturedAt = new Date();
    this.completedAt = new Date();

    if (methodDetails.method) {
        this.paymentMethod = methodDetails.method;
        this.methodDetails = methodDetails;
    }

    // Set subscription dates
    this.subscriptionStart = new Date();
    const end = new Date();

    switch (this.planDuration) {
        case 'yearly':
            end.setFullYear(end.getFullYear() + 1);
            break;
        case 'quarterly':
            end.setMonth(end.getMonth() + 3);
            break;
        default: // monthly
            end.setMonth(end.getMonth() + 1);
    }

    this.subscriptionEnd = end;
};

/**
 * Mark payment as failed
 * @param {string} reason - Failure reason
 * @param {string} code - Error code
 */
paymentSchema.methods.fail = function (reason, code) {
    this.status = 'failed';
    this.failureReason = reason;
    this.failureCode = code;
    this.completedAt = new Date();
};

/**
 * Get payment summary for user
 * @returns {object}
 */
paymentSchema.methods.getSummary = function () {
    return {
        id: this._id,
        orderId: this.razorpayOrderId,
        plan: this.plan,
        amount: this.amount / 100, // Convert to rupees
        currency: this.currency,
        status: this.status,
        paymentMethod: this.paymentMethod,
        subscriptionStart: this.subscriptionStart,
        subscriptionEnd: this.subscriptionEnd,
        createdAt: this.createdAt
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get user payment history
 * @param {string} userId - User ID
 * @param {number} limit - Max number to return
 * @returns {Promise<array>}
 */
paymentSchema.statics.getUserHistory = async function (userId, limit = 20) {
    const payments = await this.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit);

    return payments.map(p => p.getSummary());
};

/**
 * Get active subscription for user
 * @param {string} userId - User ID
 * @returns {Promise<object|null>}
 */
paymentSchema.statics.getActiveSubscription = async function (userId) {
    return this.findOne({
        userId,
        status: 'captured',
        subscriptionEnd: { $gt: new Date() }
    }).sort({ subscriptionEnd: -1 });
};

/**
 * Get revenue stats (for admin)
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Promise<object>}
 */
paymentSchema.statics.getRevenueStats = async function (startDate, endDate) {
    const [stats] = await this.aggregate([
        {
            $match: {
                status: 'captured',
                capturedAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: '$amount' },
                transactionCount: { $sum: 1 },
                avgTransaction: { $avg: '$amount' },
                byPlan: {
                    $push: { plan: '$plan', amount: '$amount' }
                }
            }
        }
    ]);

    // Calculate by plan
    const byPlan = { pro: 0, student: 0, elite: 0 };
    if (stats?.byPlan) {
        stats.byPlan.forEach(p => {
            byPlan[p.plan] = (byPlan[p.plan] || 0) + p.amount;
        });
    }

    return {
        totalRevenue: (stats?.totalRevenue || 0) / 100, // Convert to rupees
        transactionCount: stats?.transactionCount || 0,
        avgTransaction: (stats?.avgTransaction || 0) / 100,
        byPlan: {
            pro: byPlan.pro / 100,
            student: byPlan.student / 100,
            elite: byPlan.elite / 100
        }
    };
};

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
