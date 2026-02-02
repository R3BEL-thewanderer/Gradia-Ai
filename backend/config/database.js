/**
 * GRADIA - MongoDB Database Connection
 * 
 * Handles connection to MongoDB Atlas with proper error handling
 * and connection state management.
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB database
 * @returns {Promise<void>}
 */
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI;

        if (!mongoURI) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }

        // MongoDB connection options
        const options = {
            // These options ensure stable connection behavior
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 30000, // Increased from 5000
            socketTimeoutMS: 60000, // Increased from 45000
            tlsInsecure: true, // Fix for incorrect system date (2026)
            heartbeatFrequencyMS: 30000, // Reduce heartbeat frequency (default 10000)
            minHeartbeatFrequencyMS: 5000, // Minimum heartbeat frequency
            retryWrites: true,
            retryReads: true,
        };

        // Attempt connection
        const conn = await mongoose.connect(mongoURI, options);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Connection event handlers
        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err.message);
        });

        // Suppressed: These logs were too noisy due to SSL instability
        // mongoose.connection.on('disconnected', () => {
        //     console.warn('⚠️ MongoDB disconnected. Attempting reconnection...');
        // });

        // mongoose.connection.on('reconnected', () => {
        //     console.log('✅ MongoDB reconnected');
        // });

        // Handle process termination - close connection gracefully
        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('MongoDB connection closed due to app termination');
            process.exit(0);
        });

        return conn;
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);

        // Provide helpful debugging information
        if (error.message.includes('ENOTFOUND')) {
            console.error('   → Check your MONGODB_URI - hostname may be incorrect');
        } else if (error.message.includes('authentication')) {
            console.error('   → Check your MongoDB username and password');
        } else if (error.message.includes('MONGODB_URI')) {
            console.error('   → Make sure .env file exists with MONGODB_URI set');
        }

        throw error;
    }
};

/**
 * Get the current database connection state
 * @returns {string} Connection state description
 */
const getConnectionState = () => {
    const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };
    return states[mongoose.connection.readyState] || 'unknown';
};

/**
 * Close the database connection
 * @returns {Promise<void>}
 */
const closeConnection = async () => {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
};

module.exports = connectDB;
module.exports.getConnectionState = getConnectionState;
module.exports.closeConnection = closeConnection;
