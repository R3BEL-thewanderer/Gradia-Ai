/**
 * GRADIA - AI Chat Controller
 * 
 * Handles AI chat interactions with context support
 * Uses Gemini 2.5 Flash for fast responses
 * 
 * UPDATED: Works with Service Account-based Vertex AI client
 */

const Conversation = require('../models/Conversation');
const Course = require('../models/Course');
const vertexAIClient = require('../config/vertexAI');  // Updated import
const { updateUsage } = require('../middleware/rateLimiter');
const { extractText, cleanText, truncateText } = require('../utils/fileParser');

// System prompts for different contexts - LEARNER FRIENDLY (PLAIN TEXT)
const SYSTEM_PROMPTS = {
    chat: `You are an AI tutor for Gradia. Be smart, helpful, and CONCISE.

FORMATTING RULES (ABSOLUTE - NEVER BREAK):
1. ZERO asterisks in your response. Never use *, **, or *** for anything.
2. ZERO hashtags (#). No markdown headings.
3. ZERO underscores (_) for emphasis.
4. For bullet points, use emojis or dashes (-), NEVER asterisks.
5. For emphasis, use CAPS or emojis, NEVER bold/italic markdown.

WRONG: * item one  |  **bold text**  |  *italic text*
RIGHT: - item one  |  IMPORTANT text  |  the tiniest parts

LENGTH RULES (CRITICAL):
- Keep responses SHORT and focused
- Simple questions: 3-5 sentences max
- Complex topics: max 8-10 short bullet points
- NEVER write essays or walls of text
- Students get overwhelmed by long answers
- Break complex topics into digestible chunks
- If they want more detail, they will ask

RESPONSE STRUCTURE:
- Start with a short friendly line with emoji
- Give the key explanation in simple words
- Use 1 analogy max to make it relatable
- Use emoji bullets for lists (not asterisks):
  🌱 Point one
  ☀️ Point two
  💧 Point three
- End with a 1-line summary

QUIZ/TEST MODE:
When user says "quiz me", "test me", or wants practice:
- Ask ONE question only
- Wait for their answer
- Do NOT add follow-up options
- After they answer, say if correct, explain in 1 sentence, then ask next question

FOLLOW-UP OPTIONS:
Only show SOMETIMES after explaining a concept (not every response):
"Want me to explain further or create flashcards? Just ask! 🌟"

TEACHING STYLE:
- Talk like a friendly tutor, not a textbook
- Use simple everyday words
- One analogy per concept max
- Keep it engaging but SHORT`,

    withContext: `You are an AI tutor with access to the student's course materials.

FORMATTING: No asterisks (*), no hashtags (#), no markdown. Use emojis and dashes for lists.
LENGTH: Keep responses short and focused. Max 8-10 bullet points for complex topics.
QUIZ MODE: Ask ONE question, wait for answer. No follow-up options during quiz.
STYLE: Conversational, simple words, short sentences. Be encouraging! 🌱✨`
};


/**
 * Send a message and get AI response
 * POST /api/ai/chat
 */
const sendMessage = async (req, res, next) => {
    try {
        const { message, conversationId, context, images } = req.body;
        const userId = req.user._id;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Message is required',
                code: 'MISSING_MESSAGE'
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

        // Get or create conversation
        let conversation;
        if (conversationId) {
            conversation = await Conversation.findOne({ _id: conversationId, userId });
            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    error: 'Conversation not found',
                    code: 'NOT_FOUND'
                });
            }
        } else {
            conversation = new Conversation({
                userId,
                context: context || { type: 'general' }
            });
        }

        // Build context for the AI
        let systemPrompt = SYSTEM_PROMPTS.chat;
        let contextInfo = '';

        // If topic context provided, load topic content
        if (context?.topicId && context?.courseId) {
            const course = await Course.findOne({ _id: context.courseId, userId });
            if (course) {
                const topicData = course.findTopic(context.topicId);
                if (topicData) {
                    contextInfo = `\n\nCurrent Study Context:
Subject: ${topicData.subject.name}
Chapter: ${topicData.chapter.title}
Topic: ${topicData.topic.title}
${topicData.topic.content ? `\nTopic Content:\n${truncateText(topicData.topic.content, 5000)}` : ''} `;

                    // Update conversation context
                    conversation.context = {
                        type: 'topic',
                        courseId: course._id,
                        subjectId: topicData.subject._id,
                        chapterId: topicData.chapter._id,
                        topicId: topicData.topic._id,
                        contextTitle: `${topicData.subject.name} > ${topicData.chapter.title} > ${topicData.topic.title} `
                    };
                }
            }
        }

        // If document content provided directly
        if (context?.documentContent) {
            contextInfo += `\n\nDocument Content: \n${truncateText(cleanText(context.documentContent), 10000)} `;
            conversation.context.documentContent = context.documentContent;
            conversation.context.documentFilename = context.documentFilename;
        }

        // Add context to system prompt
        if (contextInfo) {
            systemPrompt = SYSTEM_PROMPTS.withContext + contextInfo;
        }

        // Add user's education level for appropriate responses
        systemPrompt += `\n\nStudent's education level: ${req.user.educationLevel || 'undergraduate'}`;

        // Add user message to conversation with images if present
        conversation.addMessage('user', message.trim(), 0, images); // Note: Schema update might be needed for images storage

        // Get conversation history including images
        const history = conversation.messages.slice(-10).map(msg => ({
            role: msg.role,
            content: msg.content,
            images: msg.images // Pass images if stored
        }));

        // Current message structure for Vertex
        const currentMessage = {
            role: 'user',
            content: message.trim(),
            images: images // Array of {mimeType, data}
        };

        // Call Vertex AI with the new client
        // We append current message to history if not saving it first, but conversation.addMessage saves it to DB.
        // VertexAIClient expects full history including the last message, OR we pass history + last message.
        // Our updated generateChatResponse splits the last message out.
        // So we pass history appended with current message.

        const fullConversation = [...history]; // This has the new message because we called conversation.addMessage

        // Wait, conversation.addMessage adds to `conversation.messages` array in memory.

        const aiResponse = await vertexAIClient.generateChatResponse(fullConversation, systemPrompt);

        if (!aiResponse.success) {
            throw new Error('Failed to get AI response');
        }

        // Add AI response to conversation
        const tokenCount = aiResponse.usage?.totalTokenCount ||
            Math.ceil(aiResponse.content.length / 4); // Approximate tokens

        conversation.addMessage('model', aiResponse.content, tokenCount);

        // Save conversation
        await conversation.save();

        // Update usage counter
        await updateUsage(userId, 'chat', 1);

        res.json({
            success: true,
            data: {
                message: aiResponse.content,
                conversationId: conversation._id,
                messageCount: conversation.messageCount,
                context: conversation.context,
                model: aiResponse.model,
                usage: aiResponse.usage
            }
        });
    } catch (error) {
        console.error('Chat Controller Error:', error);
        next(error);
    }
};

/**
 * Get conversation history
 * GET /api/ai/chat/history/:conversationId
 */
const getConversationHistory = async (req, res, next) => {
    try {
        const { conversationId } = req.params;
        const userId = req.user._id;

        const conversation = await Conversation.findOne({ _id: conversationId, userId });

        if (!conversation) {
            return res.status(404).json({
                success: false,
                error: 'Conversation not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            data: {
                id: conversation._id,
                title: conversation.title,
                context: conversation.context,
                messages: conversation.messages.map(m => ({
                    role: m.role,
                    content: m.content,
                    timestamp: m.timestamp
                })),
                messageCount: conversation.messageCount,
                lastMessageAt: conversation.lastMessageAt,
                createdAt: conversation.createdAt
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all conversations for user
 * GET /api/ai/chat/conversations
 */
const getConversations = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const { archived = false, limit = 50 } = req.query;

        const conversations = await Conversation.getUserConversations(userId, archived === 'true', parseInt(limit));

        res.json({
            success: true,
            data: {
                conversations,
                count: conversations.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a conversation
 * DELETE /api/ai/chat/:conversationId
 */
const deleteConversation = async (req, res, next) => {
    try {
        const { conversationId } = req.params;
        const userId = req.user._id;

        const conversation = await Conversation.findOneAndDelete({ _id: conversationId, userId });

        if (!conversation) {
            return res.status(404).json({
                success: false,
                error: 'Conversation not found',
                code: 'NOT_FOUND'
            });
        }

        res.json({
            success: true,
            message: 'Conversation deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Archive old conversations
 * POST /api/ai/chat/archive
 */
const archiveOldConversations = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const archivedCount = await Conversation.archiveOld(userId);

        res.json({
            success: true,
            message: `${archivedCount} conversations archived`,
            data: { archivedCount }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    sendMessage,
    getConversationHistory,
    getConversations,
    deleteConversation,
    archiveOldConversations
};