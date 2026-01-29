/**
 * GRADIA - Payment Controller
 * 
 * Razorpay payment integration for subscription plans
 * Handles order creation, payment verification, and webhooks
 */

const Payment = require('../models/Payment');
const User = require('../models/User');
const razorpay = require('../config/razorpay');

// ==========================================
// ORDER CREATION
// ==========================================

/**
 * Create a payment order
 * POST /api/payment/create-order
 */
const createOrder = async (req, res, next) => {
    try {
        const { planId } = req.body;
        const userId = req.user._id;

        if (!planId) {
            return res.status(400).json({
                success: false,
                error: 'Plan ID is required',
                code: 'MISSING_PLAN'
            });
        }

        // Check if Razorpay is configured
        if (!razorpay.isConfigured()) {
            return res.status(503).json({
                success: false,
                error: 'Payment service is not available',
                code: 'PAYMENT_UNAVAILABLE'
            });
        }

        // Get plan details
        const plan = razorpay.getPlan(planId);
        if (!plan) {
            return res.status(400).json({
                success: false,
                error: 'Invalid plan selected',
                code: 'INVALID_PLAN'
            });
        }

        // Check if student plan requires verification
        if (planId === 'student' && !req.user.isStudentVerified) {
            return res.status(403).json({
                success: false,
                error: 'Student verification required for this plan',
                code: 'VERIFICATION_REQUIRED'
            });
        }

        // Create Razorpay order
        const order = await razorpay.createOrder(planId, userId, {
            email: req.user.email,
            name: req.user.name
        });

        // Create payment record in pending state
        const payment = new Payment({
            userId,
            razorpayOrderId: order.id,
            plan: planId,
            amount: plan.amount,
            currency: razorpay.config.currency,
            status: 'pending'
        });

        await payment.save();

        res.json({
            success: true,
            data: {
                orderId: order.id,
                amount: plan.amount,
                currency: razorpay.config.currency,
                planName: plan.name,
                planDescription: plan.description,
                keyId: razorpay.config.keyId,
                prefill: {
                    name: req.user.name,
                    email: req.user.email
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Verify payment after completion
 * POST /api/payment/verify
 */
const verifyPayment = async (req, res, next) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const userId = req.user._id;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                error: 'Payment verification details are required',
                code: 'MISSING_DETAILS'
            });
        }

        // Verify signature
        const isValid = razorpay.verifyPaymentSignature(
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        );

        if (!isValid) {
            return res.status(400).json({
                success: false,
                error: 'Payment verification failed',
                code: 'INVALID_SIGNATURE'
            });
        }

        // Find and update payment record
        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            userId
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: 'Payment record not found',
                code: 'NOT_FOUND'
            });
        }

        // Fetch payment details from Razorpay
        const paymentDetails = await razorpay.fetchPayment(razorpay_payment_id);

        // Update payment record
        payment.razorpayPaymentId = razorpay_payment_id;
        payment.razorpaySignature = razorpay_signature;
        payment.status = 'completed';
        payment.completedAt = new Date();
        payment.paymentMethod = paymentDetails.method;
        payment.paymentDetails = {
            method: paymentDetails.method,
            bank: paymentDetails.bank,
            wallet: paymentDetails.wallet,
            vpa: paymentDetails.vpa,
            cardLast4: paymentDetails.card?.last4
        };

        await payment.save();

        // Update user subscription
        const plan = razorpay.getPlan(payment.plan);
        const subscriptionEnd = new Date();
        subscriptionEnd.setDate(subscriptionEnd.getDate() + plan.duration);

        await User.findByIdAndUpdate(userId, {
            'subscription.plan': payment.plan,
            'subscription.status': 'active',
            'subscription.startDate': new Date(),
            'subscription.endDate': subscriptionEnd,
            'subscription.autoRenew': false
        });

        res.json({
            success: true,
            message: 'Payment verified successfully',
            data: {
                paymentId: payment._id,
                plan: payment.plan,
                amount: payment.amount / 100,
                subscriptionEnd
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle Razorpay webhook
 * POST /api/payment/webhook
 */
const handleWebhook = async (req, res, next) => {
    try {
        const signature = req.headers['x-razorpay-signature'];

        // Verify webhook signature
        const isValid = razorpay.verifyWebhookSignature(req.body, signature);

        if (!isValid) {
            console.warn('Invalid webhook signature received');
            return res.status(400).json({ error: 'Invalid signature' });
        }

        const event = req.body.event;
        const payload = req.body.payload;

        console.log(`Razorpay webhook received: ${event}`);

        switch (event) {
            case 'payment.captured':
                await handlePaymentCaptured(payload.payment.entity);
                break;

            case 'payment.failed':
                await handlePaymentFailed(payload.payment.entity);
                break;

            case 'refund.created':
                await handleRefundCreated(payload.refund.entity);
                break;

            default:
                console.log(`Unhandled webhook event: ${event}`);
        }

        // Always respond 200 to acknowledge receipt
        res.json({ received: true });
    } catch (error) {
        console.error('Webhook error:', error);
        // Still respond 200 to prevent retries for server errors
        res.json({ received: true, error: error.message });
    }
};

/**
 * Handle payment captured webhook
 */
async function handlePaymentCaptured(paymentEntity) {
    const orderId = paymentEntity.order_id;

    const payment = await Payment.findOne({ razorpayOrderId: orderId });

    if (payment && payment.status !== 'completed') {
        payment.razorpayPaymentId = paymentEntity.id;
        payment.status = 'completed';
        payment.completedAt = new Date();
        payment.paymentMethod = paymentEntity.method;
        await payment.save();

        // Update user subscription
        const plan = razorpay.getPlan(payment.plan);
        const subscriptionEnd = new Date();
        subscriptionEnd.setDate(subscriptionEnd.getDate() + plan.duration);

        await User.findByIdAndUpdate(payment.userId, {
            'subscription.plan': payment.plan,
            'subscription.status': 'active',
            'subscription.startDate': new Date(),
            'subscription.endDate': subscriptionEnd
        });

        console.log(`Payment ${paymentEntity.id} captured for user ${payment.userId}`);
    }
}

/**
 * Handle payment failed webhook
 */
async function handlePaymentFailed(paymentEntity) {
    const orderId = paymentEntity.order_id;

    const payment = await Payment.findOne({ razorpayOrderId: orderId });

    if (payment && payment.status === 'pending') {
        payment.status = 'failed';
        payment.failureReason = paymentEntity.error_description || 'Payment failed';
        await payment.save();

        console.log(`Payment failed for order ${orderId}: ${payment.failureReason}`);
    }
}

/**
 * Handle refund created webhook
 */
async function handleRefundCreated(refundEntity) {
    const paymentId = refundEntity.payment_id;

    const payment = await Payment.findOne({ razorpayPaymentId: paymentId });

    if (payment) {
        payment.refundId = refundEntity.id;
        payment.refundAmount = refundEntity.amount;
        payment.refundStatus = 'processed';
        payment.refundedAt = new Date();
        await payment.save();

        // Optionally downgrade user subscription
        if (refundEntity.amount === payment.amount) {
            await User.findByIdAndUpdate(payment.userId, {
                'subscription.plan': 'free',
                'subscription.status': 'inactive'
            });
        }

        console.log(`Refund ${refundEntity.id} processed for payment ${paymentId}`);
    }
}

// ==========================================
// USER PAYMENT HISTORY
// ==========================================

/**
 * Get user's payment history
 * GET /api/payment/history
 */
const getPaymentHistory = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { page = 1, limit = 10 } = req.query;

        const payments = await Payment.find({ userId })
            .sort({ createdAt: -1 })
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit))
            .select('plan amount status completedAt createdAt');

        const total = await Payment.countDocuments({ userId });

        res.json({
            success: true,
            data: {
                payments: payments.map(p => ({
                    id: p._id,
                    plan: p.plan,
                    amount: p.amount / 100,
                    status: p.status,
                    date: p.completedAt || p.createdAt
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
 * Get available plans
 * GET /api/payment/plans
 */
const getPlans = async (req, res, next) => {
    try {
        const plans = razorpay.getAllPlans();
        const isStudentVerified = req.user?.isStudentVerified || false;

        res.json({
            success: true,
            data: {
                plans: plans.map(p => ({
                    ...p,
                    available: p.id !== 'student' || isStudentVerified
                })),
                currentPlan: req.user?.subscription?.plan || 'free',
                isStudentVerified
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    verifyPayment,
    handleWebhook,
    getPaymentHistory,
    getPlans
};
