/**
 * GRADIA - Flashcard Controller
 * 
 * AI-powered flashcard generation using Gemini 2.5 Pro
 * Includes spaced repetition mastery tracking
 */

const Flashcard = require('../models/Flashcard');
const Course = require('../models/Course');
const vertexAIClient = require('../config/vertexAI');
const { updateUsage } = require('../middleware/rateLimiter');

// ==========================================
// FLASHCARD SYSTEM PROMPT - LEARNER FRIENDLY
// ==========================================
const getFlashcardSystemPrompt = (numberOfCards, topicTitle, educationLevel, difficulty) => {
    return `You are a flashcard generator for Gradia, designed for all learners.

Generate ${numberOfCards} flashcards for: "${topicTitle}"
Education level: ${educationLevel || 'high school'}
Difficulty: ${difficulty || 'medium'}

⚠️ LANGUAGE: ALL content MUST be in ENGLISH ONLY. No other languages allowed.

🧠 LEARNER-FRIENDLY RULES (CRITICAL):

1. KEEP ANSWERS SHORT (2-3 sentences MAX)
2. Use SIMPLE everyday words - avoid jargon
3. Add 1-2 emojis to make it visually engaging
4. Use bullet points for lists (max 3 points)
5. Explain like talking to a friend
6. One main idea per card - don't overload

EXAMPLE OF GOOD FLASHCARD:
Question: "What is photosynthesis?"
Answer: "🌱 It's how plants make their own food! They use sunlight, water, and air (CO₂) to create sugar for energy."

EXAMPLE OF BAD FLASHCARD (TOO COMPLEX):
Answer: "Photosynthesis is a complex biochemical process occurring in the thylakoid membranes of chloroplasts where light-dependent reactions convert solar energy into ATP and NADPH..."

CRITICAL: Return ONLY valid JSON array. No markdown, no extra text.

Format:
[
  {
    "front": "Simple question with emoji? 🤔",
    "back": "Short, friendly answer with emoji! 🌟",
    "difficulty": "easy|medium|hard"
  }
]`
};

/**
 * Generate flashcards from topic or custom content
 * POST /api/ai/flashcards/generate
 */
const generateFlashcards = async (req, res, next) => {
    try {
        const {
            topicId,
            courseId,
            customContent,
            topicTitle,
            numberOfCards = 10,
            difficulty = 'mixed'
        } = req.body;

        const userId = req.user._id;
        const educationLevel = req.user.educationLevel || 'undergraduate';

        // Validate input
        if (!topicId && !customContent && !topicTitle) {
            return res.status(400).json({
                success: false,
                error: 'Either topicId, topicTitle, or customContent is required',
                code: 'MISSING_INPUT'
            });
        }

        // Check if Vertex AI is configured
        if (!vertexAIClient.isConfigured()) {
            return res.status(503).json({
                success: false,
                error: 'AI service is not available',
                code: 'AI_UNAVAILABLE'
            });
        }

        let content = customContent || '';
        let title = topicTitle || 'Study Material';
        let sourceTopicId = topicId;
        let sourceCourseId = courseId;

        // If topicId provided, get content from course
        if (topicId && courseId) {
            const course = await Course.findOne({ _id: courseId, userId });
            if (course) {
                const topicData = course.findTopic(topicId);
                if (topicData) {
                    title = `${topicData.subject.name} - ${topicData.chapter.title} - ${topicData.topic.title}`;
                    content = topicData.topic.content || '';
                }
            }
        }

        // Build prompt
        const systemPrompt = getFlashcardSystemPrompt(numberOfCards, title, educationLevel, difficulty);
        const userPrompt = content
            ? `Generate ${numberOfCards} high-quality flashcards from this content about "${title}":\n\n${content}`
            : `Generate ${numberOfCards} high-quality flashcards about: ${title}`;

        // Call Gemini Pro for generation
        // Call Gemini Pro for generation
        const result = await vertexAIClient.generateWithPro(
            userPrompt,
            systemPrompt
        );

        if (!result.success) {
            throw new Error('Failed to generate flashcards');
        }

        // Parse JSON response
        let flashcardsData;
        try {
            flashcardsData = vertexAIClient.parseJSONResponse(result.content);
            if (!Array.isArray(flashcardsData)) {
                flashcardsData = flashcardsData.flashcards || [];
            }
        } catch (parseError) {
            throw new Error('AI returned invalid JSON format');
        }

        // Save flashcards to database
        const savedFlashcards = [];
        for (const card of flashcardsData) {
            const flashcard = new Flashcard({
                userId,
                courseId: sourceCourseId,
                topicId: sourceTopicId,
                front: card.front,
                back: card.back,
                difficulty: card.difficulty || 'medium',
                isAIGenerated: true,
                aiGenerationDetails: {
                    model: 'gemini-2.5-pro-002',
                    prompt: userPrompt.substring(0, 500),
                    generatedAt: new Date()
                }
            });
            await flashcard.save();
            savedFlashcards.push(flashcard);
        }

        // Update usage counter
        await updateUsage(userId, 'flashcards', numberOfCards);

        res.status(201).json({
            success: true,
            message: `Generated ${savedFlashcards.length} flashcards`,
            data: {
                flashcards: savedFlashcards,
                count: savedFlashcards.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get flashcards for user
 * GET /api/ai/flashcards
 */
const getFlashcards = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const {
            topicId,
            courseId,
            masteryLevel,
            dueForReview = false,
            limit = 50
        } = req.query;

        const query = { userId };

        if (topicId) query.topicId = topicId;
        if (courseId) query.courseId = courseId;
        if (masteryLevel) query.masteryLevel = masteryLevel;

        let flashcards;

        if (dueForReview === 'true') {
            // Get cards due for review (spaced repetition)
            flashcards = await Flashcard.getDueForReview(userId, parseInt(limit));
        } else {
            flashcards = await Flashcard.find(query)
                .sort({ createdAt: -1 })
                .limit(parseInt(limit));
        }

        res.json({
            success: true,
            data: {
                flashcards,
                count: flashcards.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get flashcard statistics
 * GET /api/ai/flashcards/stats
 */
const getFlashcardStats = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { topicId, courseId } = req.query;

        const stats = await Flashcard.getStats(userId, topicId);

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update mastery level after review
 * PUT /api/ai/flashcards/:flashcardId/review
 */
const updateMasteryLevel = async (req, res, next) => {
    try {
        const { flashcardId } = req.params;
        const { quality } = req.body; // 0-5 quality rating (SM-2 algorithm)
        const userId = req.user._id;

        if (quality === undefined || quality < 0 || quality > 5) {
            return res.status(400).json({
                success: false,
                error: 'Quality rating (0-5) is required',
                code: 'INVALID_QUALITY'
            });
        }

        const flashcard = await Flashcard.findOne({ _id: flashcardId, userId });

        if (!flashcard) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard not found',
                code: 'NOT_FOUND'
            });
        }

        // Record review using SM-2 algorithm
        flashcard.recordReview(quality);
        await flashcard.save();

        res.json({
            success: true,
            message: 'Review recorded',
            data: {
                flashcard: {
                    id: flashcard._id,
                    masteryLevel: flashcard.masteryLevel,
                    nextReviewAt: flashcard.nextReviewAt,
                    interval: flashcard.interval,
                    reviewCount: flashcard.reviewCount,
                    accuracy: flashcard.getAccuracy()
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a flashcard
 * DELETE /api/ai/flashcards/:flashcardId
 */
const deleteFlashcard = async (req, res, next) => {
    try {
        const { flashcardId } = req.params;
        const userId = req.user._id;

        const flashcard = await Flashcard.findOneAndDelete({ _id: flashcardId, userId });

        if (!flashcard) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            message: 'Flashcard deleted'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Start a study session (returns due cards)
 * GET /api/ai/flashcards/study-session
 */
const startStudySession = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { topicId, limit = 20 } = req.query;

        // Get cards due for review, prioritizing overdue ones
        const dueCards = await Flashcard.getDueForReview(userId, parseInt(limit));

        // If not enough due cards, add new/learning cards
        let cards = dueCards;
        if (dueCards.length < limit && topicId) {
            const additionalCards = await Flashcard.find({
                userId,
                topicId,
                _id: { $nin: dueCards.map(c => c._id) },
                masteryLevel: { $in: ['new', 'learning'] }
            }).limit(parseInt(limit) - dueCards.length);

            cards = [...dueCards, ...additionalCards];
        }

        res.json({
            success: true,
            data: {
                cards,
                count: cards.length,
                sessionStarted: new Date().toISOString()
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    generateFlashcards,
    getFlashcards,
    getFlashcardStats,
    updateMasteryLevel,
    deleteFlashcard,
    startStudySession
};
