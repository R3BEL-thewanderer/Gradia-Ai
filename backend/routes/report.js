const express = require('express');
const router = express.Router();

const reportController = require('../controllers/reportController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

/**
 * Manually trigger weekly report generation
 * @route POST /api/reports/generate-weekly
 */
router.post('/generate-weekly', reportController.generateWeeklyReport);

/**
 * Get reports for a user
 * @route GET /api/reports/weekly/:userId
 */
router.get('/weekly/:userId', reportController.getReports);

/**
 * Get a specific report
 * @route GET /api/reports/:id
 */
router.get('/:id', reportController.getReport);

/**
 * Export report as PDF
 * @route GET /api/reports/:id/pdf
 */
router.get('/:id/pdf', reportController.exportReportPDF);

module.exports = router;
