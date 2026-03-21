/**
 * GRADIA - Quiz Controller
 * 
 * AI-powered quiz generation using Gemini 2.5 Pro
 * Supports multiple choice, true/false, and short answer
 */

const Quiz = require('../models/Quiz');
const Course = require('../models/Course');
const vertexAIClient = require('../config/vertexAI');
const { updateUsage } = require('../middleware/rateLimiter');

// ==========================================
// QUIZ SYSTEM PROMPT - LEARNER FRIENDLY
// ==========================================
const getQuizSystemPrompt = (numberOfQuestions, topicTitle, subject, difficulty, questionTypes, educationLevel) => {
    return `You are a quiz generator for Gradia, designed for all learners.

Create ${numberOfQuestions} ${difficulty} questions about: "${topicTitle}"
Subject: ${subject || 'General'}
Education level: ${educationLevel || 'high school'}
Question types: ${questionTypes.join(', ')}

⚠️ LANGUAGE: ALL content MUST be in ENGLISH ONLY. No other languages allowed.

🧠 LEARNER-FRIENDLY RULES (CRITICAL):

1. Questions should be CLEAR and DIRECT - no trick questions!
2. Keep questions SHORT (1-2 sentences max)
3. Use SIMPLE everyday language
4. Explanations should be 1-2 sentences only
5. For multiple choice: make wrong answers clearly different from correct one
6. Add an emoji to each question for visual engagement

EXAMPLE OF GOOD QUESTION:
"🌱 What do plants need to make food?"
Options: ["Sunlight and water", "Just darkness", "Only soil", "Ice and snow"]
Explanation: "Plants use sunlight and water (plus CO₂) to make their food! 🌿"

EXAMPLE OF BAD QUESTION (TOO COMPLEX):
"Which biochemical pathway is responsible for the light-dependent reactions in photosynthesis?"

CRITICAL: Return ONLY valid JSON array. No markdown, no extra text.

Format:
[
  {
    "type": "multiple_choice|true_false|short_answer",
    "question": "Clear question with emoji? 🤔",
    "options": ["option1", "option2", "option3", "option4"],
    "correctAnswer": 0,
    "explanation": "Short, friendly explanation! 🌟"
  }
]

For true/false questions, use options: ["True", "False"] with correctAnswer as 0 or 1.`;
};

/**
 * Generate a quiz from topic or custom content
 * POST /api/ai/quiz/generate
 */
const generateQuiz = async (req, res, next) => {
    try {
        const {
            topicId,
            courseId,
            customContent,
            topicTitle,
            subject,
            numberOfQuestions = 10,
            difficulty = 'medium',
            questionTypes = ['multiple_choice', 'true_false'],
            timeLimit = 15 // minutes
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
        let subjectName = subject || '';
        let sourceTopicId = topicId;
        let sourceCourseId = courseId;

        // If topicId provided, get content from course
        if (topicId && courseId) {
            const course = await Course.findOne({ _id: courseId, userId });
            if (course) {
                const topicData = course.findTopic(topicId);
                if (topicData) {
                    title = topicData.topic.title;
                    subjectName = topicData.subject.name;
                    content = topicData.topic.content || '';
                }
            }
        }

        // Build prompts
        const systemPrompt = getQuizSystemPrompt(
            numberOfQuestions,
            title,
            subjectName,
            difficulty,
            questionTypes,
            educationLevel
        );

        const userPrompt = content
            ? `Generate ${numberOfQuestions} quiz questions from this content about "${title}":\n\n${content}`
            : `Generate ${numberOfQuestions} quiz questions about: ${title}`;

        // Call Gemini Pro for generation
        // Call Gemini Pro for generation
        const result = await vertexAIClient.generateWithPro(
            userPrompt,
            systemPrompt
        );

        if (!result.success) {
            throw new Error('Failed to generate quiz');
        }

        // Parse JSON response
        let questionsData;
        try {
            questionsData = vertexAIClient.parseJSONResponse(result.content);
            if (!Array.isArray(questionsData)) {
                questionsData = questionsData.questions || [];
            }
        } catch (parseError) {
            throw new Error('AI returned invalid JSON format');
        }

        // Create quiz in database
        const quiz = new Quiz({
            userId,
            courseId: sourceCourseId,
            topicId: sourceTopicId,
            title: `Quiz: ${title}`,
            description: `AI-generated ${difficulty} quiz with ${numberOfQuestions} questions`,
            configuration: {
                numberOfQuestions,
                difficulty,
                timeLimit,
                questionTypes,
                showExplanations: true,
                shuffleQuestions: true
            },
            questions: questionsData.map((q, index) => ({
                type: q.type || 'multiple_choice',
                question: q.question,
                options: q.options || [],
                correctAnswer: q.correctAnswer,
                explanation: q.explanation,
                points: q.type === 'short_answer' ? 2 : 1,
                order: index + 1
            })),
            isAIGenerated: true,
            aiGenerationDetails: {
                model: 'gemini-2.5-pro-002',
                prompt: userPrompt.substring(0, 500),
                generatedAt: new Date()
            }
        });

        await quiz.save();

        // Update usage counter
        await updateUsage(userId, 'quizzes', 1);

        res.status(201).json({
            success: true,
            message: `Generated quiz with ${questionsData.length} questions`,
            quiz: {
                _id: quiz._id,
                id: quiz._id,
                topic: title,
                title: quiz.title,
                difficulty: difficulty,
                questions: quiz.questions,
                questionCount: quiz.questions.length,
                timeLimit: timeLimit,
                createdAt: quiz.createdAt
            }
        });
    } catch (error) {
        console.error('📝 [Quiz] Generation Error:', error.message);
        console.error('📝 [Quiz] Full Stack:', error.stack);
        res.status(500).json({
            success: false,
            error: 'Failed to generate quiz',
            details: error.message
        });
    }
};

/**
 * Start a quiz attempt
 * POST /api/ai/quiz/:quizId/start
 */
const startQuiz = async (req, res, next) => {
    try {
        const { quizId } = req.params;
        const userId = req.user._id;

        const quiz = await Quiz.findOne({ _id: quizId, userId });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: 'Quiz not found',
                code: 'NOT_FOUND'
            });
        }

        // Start the quiz
        quiz.start();
        await quiz.save();

        // Return questions without correct answers
        const questions = quiz.questions.map(q => ({
            id: q._id,
            type: q.type,
            question: q.question,
            options: q.options,
            points: q.points,
            order: q.order
        }));

        // Shuffle if configured
        if (quiz.configuration.shuffleQuestions) {
            questions.sort(() => Math.random() - 0.5);
        }

        res.json({
            success: true,
            data: {
                quizId: quiz._id,
                title: quiz.title,
                questions,
                timeLimit: quiz.configuration.timeLimit,
                startedAt: quiz.startedAt
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Submit quiz answers
 * POST /api/ai/quiz/:quizId/submit
 */
const submitQuiz = async (req, res, next) => {
    try {
        const { quizId } = req.params;
        const { answers } = req.body; // Array of { questionId, answer }
        const userId = req.user._id;

        if (!answers || !Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                error: 'Answers array is required',
                code: 'MISSING_ANSWERS'
            });
        }

        const quiz = await Quiz.findOne({ _id: quizId, userId });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: 'Quiz not found',
                code: 'NOT_FOUND'
            });
        }

        if (quiz.status === 'completed') {
            return res.status(400).json({
                success: false,
                error: 'Quiz already submitted',
                code: 'ALREADY_SUBMITTED'
            });
        }

        // Record answers and calculate score
        for (const answer of answers) {
            quiz.submitAnswer(answer.questionId, answer.answer);
        }

        // Complete the quiz
        quiz.complete();
        await quiz.save();

        // Build results with explanations
        const results = quiz.questions.map(q => {
            const userAnswer = q.userAnswer;
            const isCorrect = q.isCorrect;

            return {
                questionId: q._id,
                question: q.question,
                userAnswer,
                correctAnswer: q.options[q.correctAnswer] || q.correctAnswer,
                isCorrect,
                explanation: quiz.configuration.showExplanations ? q.explanation : null,
                points: q.points,
                earnedPoints: isCorrect ? q.points : 0
            };
        });

        res.json({
            success: true,
            message: 'Quiz submitted successfully',
            data: {
                quizId: quiz._id,
                score: quiz.results.score,
                percentage: quiz.results.percentage,
                totalQuestions: quiz.results.totalQuestions,
                correctAnswers: quiz.results.correctAnswers,
                incorrectAnswers: quiz.results.incorrectAnswers,
                timeTaken: quiz.results.timeTaken,
                results,
                completedAt: quiz.completedAt
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get quiz by ID
 * GET /api/ai/quiz/:quizId
 */
const getQuiz = async (req, res, next) => {
    try {
        const { quizId } = req.params;
        const userId = req.user._id;

        const quiz = await Quiz.findOne({ _id: quizId, userId });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: 'Quiz not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            data: { quiz }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get quiz history for user
 * GET /api/ai/quiz/history
 */
const getQuizHistory = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const {
            topicId,
            courseId,
            status,
            limit = 20
        } = req.query;

        const query = { userId };
        if (topicId) query.topicId = topicId;
        if (courseId) query.courseId = courseId;
        if (status) query.status = status;

        const quizzes = await Quiz.find(query)
            .select('title status configuration.difficulty results.score results.percentage completedAt createdAt')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.json({
            success: true,
            data: {
                quizzes,
                count: quizzes.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get quiz statistics
 * GET /api/ai/quiz/stats
 */
const getQuizStats = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { topicId } = req.query;

        const stats = await Quiz.getPerformanceStats(userId, topicId);

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a quiz
 * DELETE /api/ai/quiz/:quizId
 */
const deleteQuiz = async (req, res, next) => {
    try {
        const { quizId } = req.params;
        const userId = req.user._id;

        const quiz = await Quiz.findOneAndDelete({ _id: quizId, userId });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: 'Quiz not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            message: 'Quiz deleted'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    generateQuiz,
    startQuiz,
    submitQuiz,
    getQuiz,
    getQuizHistory,
    getQuizStats,
    deleteQuiz
};
