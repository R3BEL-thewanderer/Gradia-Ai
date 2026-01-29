const mongoose = require('mongoose');

const mindMapSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    // Hierarchical structure suitable for mind map libraries (e.g., d3, react-flow)
    data: {
        id: String, // Root node ID
        label: String, // Root label
        children: [{
            id: String,
            label: String,
            children: [] // Recursive structure
        }]
    },
    // Raw AI response text just in case
    rawContent: String,

    isAIGenerated: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

mindMapSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('MindMap', mindMapSchema);
