const mongoose = require('mongoose');
const Task = require('../models/Task');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error);
        process.exit(1);
    }
};

const migrateTasks = async () => {
    await connectDB();

    try {
        console.log('🔄 Starting migration: Adding timer fields to tasks...');

        const result = await Task.updateMany(
            { timer: { $exists: false } },
            {
                $set: {
                    timer: {
                        isActive: false,
                        startedAt: null,
                        pausedAt: null,
                        totalElapsedSeconds: 0,
                        estimatedSeconds: null,
                        sessions: []
                    },
                    actualTimeSpent: 0
                }
            }
        );

        console.log(`✅ Migration complete. Modified ${result.modifiedCount} tasks.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration Failed:', error);
        process.exit(1);
    }
};

migrateTasks();
