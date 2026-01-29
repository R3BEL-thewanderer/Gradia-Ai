/**
 * GRADIA - Razorpay Configuration
 * 
 * Payment gateway integration for subscription plans
 * Plans: Pro (₹249), Student (₹399), Elite (₹499)
 */

const Razorpay = require('razorpay');
const crypto = require('crypto');

// ==========================================
// CONFIGURATION
// ==========================================
const config = {
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    keySecret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret_placeholder',
    currency: 'INR',

    // Subscription Plans (prices in paise - 100 paise = ₹1)
    plans: {
        pro: {
            name: 'Pro Plan',
            amount: 24900, // ₹249
            description: 'Pro Plan - Enhanced AI features',
            duration: 30, // days
            features: [
                '50 AI messages/day',
                '5 flashcard sets/day',
                '3 quizzes/day',
                '2 mind maps/day',
                'Basic analytics'
            ]
        },
        student: {
            name: 'Student Plan',
            amount: 39900, // ₹399
            description: 'Student Plan - Full access with verification',
            duration: 30,
            features: [
                '150 AI messages/day',
                '15 flashcard sets/day',
                '8 quizzes/day',
                '5 mind maps/day',
                'Advanced analytics',
                'Priority support'
            ],
            requiresVerification: true
        },
        elite: {
            name: 'Elite Plan',
            amount: 49900, // ₹499
            description: 'Elite Plan - Premium access',
            duration: 30,
            features: [
                '150 AI messages/day',
                '15 flashcard sets/day',
                '8 quizzes/day',
                '5 mind maps/day',
                'Advanced analytics',
                'Priority support',
                'Early access to features'
            ]
        }
    }
};

// ==========================================
// RAZORPAY INSTANCE
// ==========================================
let razorpayInstance = null;

try {
    razorpayInstance = new Razorpay({
        key_id: config.keyId,
        key_secret: config.keySecret
    });
} catch (error) {
    console.warn('Razorpay initialization failed:', error.message);
    console.warn('Payment features will not work until Razorpay is configured.');
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Check if Razorpay is configured
 */
function isConfigured() {
    return razorpayInstance &&
        config.keyId !== 'rzp_test_placeholder' &&
        config.keySecret !== 'placeholder_secret';
}

/**
 * Get plan details by plan ID
 */
function getPlan(planId) {
    return config.plans[planId] || null;
}

/**
 * Get all available plans
 */
function getAllPlans() {
    return Object.entries(config.plans).map(([id, plan]) => ({
        id,
        ...plan,
        amountFormatted: `₹${plan.amount / 100}`
    }));
}

/**
 * Create a Razorpay order
 */
async function createOrder(planId, userId, notes = {}) {
    if (!isConfigured()) {
        throw new Error('Razorpay is not configured');
    }

    const plan = getPlan(planId);
    if (!plan) {
        throw new Error(`Invalid plan: ${planId}`);
    }

    const options = {
        amount: plan.amount,
        currency: config.currency,
        receipt: `gradia_${userId}_${Date.now()}`,
        notes: {
            planId,
            userId: userId.toString(),
            planName: plan.name,
            ...notes
        }
    };

    const order = await razorpayInstance.orders.create(options);
    return order;
}

/**
 * Verify payment signature
 */
function verifyPaymentSignature(orderId, paymentId, signature) {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
        .createHmac('sha256', config.keySecret)
        .update(body)
        .digest('hex');

    return expectedSignature === signature;
}

/**
 * Verify webhook signature
 */
function verifyWebhookSignature(body, signature) {
    const expectedSignature = crypto
        .createHmac('sha256', config.webhookSecret)
        .update(JSON.stringify(body))
        .digest('hex');

    return expectedSignature === signature;
}

/**
 * Fetch payment details
 */
async function fetchPayment(paymentId) {
    if (!isConfigured()) {
        throw new Error('Razorpay is not configured');
    }
    return razorpayInstance.payments.fetch(paymentId);
}

/**
 * Fetch order details
 */
async function fetchOrder(orderId) {
    if (!isConfigured()) {
        throw new Error('Razorpay is not configured');
    }
    return razorpayInstance.orders.fetch(orderId);
}

/**
 * Issue refund
 */
async function issueRefund(paymentId, amount = null, notes = {}) {
    if (!isConfigured()) {
        throw new Error('Razorpay is not configured');
    }

    const options = { notes };
    if (amount) {
        options.amount = amount; // Partial refund in paise
    }

    return razorpayInstance.payments.refund(paymentId, options);
}

module.exports = {
    config,
    razorpayInstance,
    isConfigured,
    getPlan,
    getAllPlans,
    createOrder,
    verifyPaymentSignature,
    verifyWebhookSignature,
    fetchPayment,
    fetchOrder,
    issueRefund
};
