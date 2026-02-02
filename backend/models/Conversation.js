/**
 * GRADIA - Conversation Model
 * 
 * AI Chat conversation history storage
 * Preserves context across sessions
 */

const mongoose = require('mongoose');

// ==========================================
// MESSAGE SCHEMA
// ==========================================
const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ['user', 'model', 'system'],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    images: [{
        mimeType: String,
        data: String // Base64
    }],
    // Token count for usage tracking
    tokens: Number,
    // Timestamp
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: true });

// ==========================================
// MAIN CONVERSATION SCHEMA
// ==========================================
const conversationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    // ==========================================
    // CONVERSATION INFO
    // ==========================================
    title: {
        type: String,
        default: 'New Conversation',
        maxlength: [200, 'Title cannot exceed 200 characters']
    },

    // ==========================================
    // CONTEXT
    // ==========================================
    context: {
        type: {
            type: String,
            enum: ['topic', 'chapter', 'subject', 'document', 'general'],
            default: 'general'
        },
        // Reference to course content
        courseId: mongoose.Schema.Types.ObjectId,
        subjectId: mongoose.Schema.Types.ObjectId,
        chapterId: mongoose.Schema.Types.ObjectId,
        topicId: mongoose.Schema.Types.ObjectId,

        // Context title for display
        contextTitle: String,

        // Extracted text from document (if applicable)
        documentContent: String,
        documentFilename: String
    },

    // ==========================================
    // MESSAGES
    // ==========================================
    messages: [messageSchema],

    // ==========================================
    // METADATA
    // ==========================================
    messageCount: {
        type: Number,
        default: 0
    },
    totalTokens: {
        type: Number,
        default: 0
    },

    // ==========================================
    // STATUS
    // ==========================================
    isArchived: {
        type: Boolean,
        default: false
    },
    isPinned: {
        type: Boolean,
        default: false
    },

    // ==========================================
    // ACTIVITY
    // ==========================================
    lastMessageAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// ==========================================
// INDEXES
// ==========================================
conversationSchema.index({ userId: 1, lastMessageAt: -1 });
conversationSchema.index({ userId: 1, isArchived: 1 });
conversationSchema.index({ userId: 1, isPinned: -1, lastMessageAt: -1 });
conversationSchema.index({ userId: 1, 'context.topicId': 1 });

// ==========================================
// INSTANCE METHODS
// ==========================================

/**
 * Add a message to the conversation
 * @param {string} role - 'user' or 'model'
 * @param {string} content - Message content
 * @param {number} tokenCount - Token count (optional)
 */
conversationSchema.methods.addMessage = function (role, content, tokenCount = 0, images = []) {
    this.messages.push({
        role,
        content,
        tokenCount,
        images,
        timestamp: new Date()
    });

    this.messageCount = this.messages.length;
    this.totalTokens += tokenCount;
    this.lastMessageAt = new Date();

    // Update title from first user message if still default
    if (this.title === 'New Conversation' && role === 'user') {
        // Use first 50 characters of first user message
        this.title = content.substring(0, 50) + (content.length > 50 ? '...' : '');
    }
};

/**
 * Get conversation history formatted for AI
 * @param {number} limit - Max messages to include
 * @returns {array}
 */
conversationSchema.methods.getHistoryForAI = function (limit = 20) {
    // Get last N messages (excluding system messages)
    const relevantMessages = this.messages
        .filter(m => m.role !== 'system')
        .slice(-limit);

    return relevantMessages.map(m => ({
        role: m.role,
        content: m.content
    }));
};

/**
 * Get conversation summary for listing
 * @returns {object}
 */
conversationSchema.methods.getSummary = function () {
    const lastMessage = this.messages[this.messages.length - 1];

    return {
        id: this._id,
        title: this.title,
        contextType: this.context?.type,
        contextTitle: this.context?.contextTitle,
        messageCount: this.messageCount,
        lastMessagePreview: lastMessage?.content?.substring(0, 100),
        lastMessageAt: this.lastMessageAt,
        isPinned: this.isPinned,
        isArchived: this.isArchived
    };
};

// ==========================================
// STATIC METHODS
// ==========================================

/**
 * Get user's conversations
 * @param {string} userId - User ID
 * @param {boolean} includeArchived - Include archived conversations
 * @param {number} limit - Max number to return
 * @returns {Promise<array>}
 */
conversationSchema.statics.getUserConversations = async function (userId, includeArchived = false, limit = 50) {
    const filter = { userId };
    if (!includeArchived) {
        filter.isArchived = false;
    }

    const conversations = await this.find(filter)
        .sort({ isPinned: -1, lastMessageAt: -1 })
        .limit(limit);

    return conversations.map(c => c.getSummary());
};

/**
 * Get conversations for a specific topic
 * @param {string} userId - User ID
 * @param {string} topicId - Topic ID
 * @returns {Promise<array>}
 */
conversationSchema.statics.getByTopic = async function (userId, topicId) {
    const conversations = await this.find({
        userId,
        'context.topicId': topicId,
        isArchived: false
    }).sort({ lastMessageAt: -1 });

    return conversations.map(c => c.getSummary());
};

/**
 * Get or create a conversation for general chat
 * @param {string} userId - User ID
 * @returns {Promise<Conversation>}
 */
conversationSchema.statics.getOrCreateGeneral = async function (userId) {
    // Look for recent general conversation (within last 24 hours)
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    let conversation = await this.findOne({
        userId,
        'context.type': 'general',
        isArchived: false,
        lastMessageAt: { $gte: dayAgo }
    }).sort({ lastMessageAt: -1 });

    if (!conversation) {
        conversation = new this({
            userId,
            context: { type: 'general' }
        });
        await conversation.save();
    }

    return conversation;
};

/**
 * Archive old conversations (older than 30 days with no activity)
 * @param {string} userId - User ID
 * @returns {Promise<number>} - Number of archived conversations
 */
conversationSchema.statics.archiveOld = async function (userId) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const result = await this.updateMany(
        {
            userId,
            lastMessageAt: { $lt: thirtyDaysAgo },
            isPinned: false,
            isArchived: false
        },
        { isArchived: true }
    );

    return result.modifiedCount;
};

const Conversation = mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
