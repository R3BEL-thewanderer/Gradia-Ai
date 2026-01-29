/**
 * GRADIA - Payment Routes
 * 
 * POST /api/payment/create-order - Create payment order
 * POST /api/payment/verify - Verify payment
 * POST /api/payment/webhook - Razorpay webhook
 * GET /api/payment/history - Payment history
 * GET /api/payment/plans - Available plans
 */

const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/paymentController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// ==========================================
// PUBLIC ROUTES
// ==========================================

/**
 * Get available plans (public, but shows availability based on auth)
 * @route GET /api/payment/plans
 */
router.get('/plans', optionalAuth, paymentController.getPlans);

/**
 * Razorpay webhook (public, verified by signature)
 * @route POST /api/payment/webhook
 */
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

// ==========================================
// AUTHENTICATED ROUTES
// ==========================================

/**
 * Create payment order
 * @route POST /api/payment/create-order
 * @body {string} planId - Plan to purchase (pro, student, elite)
 */
router.post('/create-order', authenticateToken, paymentController.createOrder);

/**
 * Verify payment after completion
 * @route POST /api/payment/verify
 * @body {string} razorpay_order_id - Order ID
 * @body {string} razorpay_payment_id - Payment ID
 * @body {string} razorpay_signature - Signature for verification
 */
router.post('/verify', authenticateToken, paymentController.verifyPayment);

/**
 * Get payment history
 * @route GET /api/payment/history
 * @query {number} page - Page number
 * @query {number} limit - Items per page
 */
router.get('/history', authenticateToken, paymentController.getPaymentHistory);

module.exports = router;
