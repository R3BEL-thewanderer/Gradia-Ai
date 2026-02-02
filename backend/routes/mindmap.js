const express = require('express');
const router = express.Router();

const mindmapController = require('../controllers/mindmapController');
const { authenticateToken, requireActivePlan } = require('../middleware/auth');
const { checkUsageLimit } = require('../middleware/rateLimiter');

// All routes require authentication
router.use(authenticateToken);

/**
 * Generate a mind map using AI
 * @route POST /api/ai/mindmap/generate
 * @body {string} topic - Topic to generate mind map for
 * @body {string} context - Optional context or description
 */
router.post(
    '/generate',
    // requireActivePlan(['free', 'pro', 'student', 'elite']), // Disabled for development
    checkUsageLimit('mindmaps'),
    mindmapController.generateMindMap
);

/**
 * Get all mind maps for user
 * @route GET /api/ai/mindmap
 */
router.get('/', mindmapController.getMindMaps);

/**
 * Get a specific mind map
 * @route GET /api/ai/mindmap/:id
 */
router.get('/:id', mindmapController.getMindMap);

/**
 * Save a generated mind map
 * @route POST /api/ai/mindmap/save
 */
router.post('/save', mindmapController.saveMindMap);

/**
 * Delete a mind map
 * @route DELETE /api/ai/mindmap/:id
 */
router.delete('/:id', mindmapController.deleteMindMap);

module.exports = router;
