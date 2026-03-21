// WARNING: Global SSL Bypass for incorrect system date (2026)
// This strictly allows the server to run despite expired/invalid certificates
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
process.env.NODE_TLS_MIN_v1_0 = '1'; // Allow older TLS versions
process.env.UV_THREADPOOL_SIZE = '128'; // Increase thread pool for TLS operations

/**
 * GRADIA BACKEND - Express Server Entry Point
 * 
 * AI-Powered Educational Platform
 * Project: gradia-485304
 * Region: us-central1
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
// TLS bypass moved to top
const mongoose = require('mongoose');

// Import database configuration
const connectDB = require('./config/database');

// Import route handlers
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const fileRoutes = require('./routes/file');
const courseRoutes = require('./routes/course');
const aiChatRoutes = require('./routes/aiChat');
const flashcardRoutes = require('./routes/flashcard');
const quizRoutes = require('./routes/quiz');
const verificationRoutes = require('./routes/verification');
const paymentRoutes = require('./routes/payment');
const taskRoutes = require('./routes/task');
const analyticsRoutes = require('./routes/analytics');

const adminRoutes = require('./routes/admin');
const mindmapRoutes = require('./routes/mindmap');
const reportRoutes = require('./routes/report');
const initCronJobs = require('./services/cronService'); // Import Cron Service

// Import middleware
const errorHandler = require('./middleware/errorHandler');

// Initialize Express app
const app = express();

// ==================================
// SECURITY MIDDLEWARE
// ==================================
app.use(helmet());

// ==================================
// CORS CONFIGURATION
// ==================================
const corsOptions = {
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://localhost:5173', // Vite default port
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// ==================================
// BODY PARSING MIDDLEWARE
// ==================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================================
// REQUEST LOGGING (Development)
// ==================================
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
        next();
    });
}

// ==================================
// HEALTH CHECK ENDPOINTS
// ==================================
app.get('/', (req, res) => {
    res.json({
        name: 'Gradia API',
        version: '1.0.0',
        status: 'running',
        timestamp: new Date().toISOString()
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        uptime: process.uptime(),
        memory: process.memoryUsage()
    });
});

// ==================================
// API ROUTES
// ==================================
const API_PREFIX = '/api';

// Authentication routes
app.use(`${API_PREFIX}/auth`, authRoutes);

// User routes
app.use(`${API_PREFIX}/users`, userRoutes);

// File upload routes
app.use(`${API_PREFIX}/files`, fileRoutes);

// Course management routes
app.use(`${API_PREFIX}/courses`, courseRoutes);

// AI Study Lab routes
app.use(`${API_PREFIX}/ai`, aiChatRoutes);
app.use(`${API_PREFIX}/ai`, flashcardRoutes);
app.use(`${API_PREFIX}/ai`, quizRoutes);

// Payment routes
app.use(`${API_PREFIX}/payment`, paymentRoutes);

// Verification routes
app.use(`${API_PREFIX}/verification`, verificationRoutes);

// Task routes
app.use(`${API_PREFIX}/tasks`, taskRoutes);

// Analytics routes
app.use(`${API_PREFIX}/analytics`, analyticsRoutes);

// Admin routes
app.use(`${API_PREFIX}/admin`, adminRoutes);

// Mind Map routes
app.use(`${API_PREFIX}/ai/mindmap`, mindmapRoutes);

// Weekly Report routes
app.use(`${API_PREFIX}/reports`, reportRoutes);

// ==================================
// 404 HANDLER
// ==================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path,
        method: req.method
    });
});

// ==================================
// GLOBAL ERROR HANDLER
// ==================================
app.use(errorHandler);

// ==================================
// DATABASE CONNECTION & SERVER START
// ==================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Initialize Cron Jobs
        initCronJobs();

        // Start Express server
        app.listen(PORT, () => {
            console.log('');
            console.log('🚀 ═══════════════════════════════════════════');
            console.log('   GRADIA BACKEND SERVER');
            console.log('═══════════════════════════════════════════════');
            console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`   Port: ${PORT}`);
            console.log(`   API Base: http://localhost:${PORT}/api`);
            console.log('═══════════════════════════════════════════════');
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err.message);
    // Close server & exit process
    process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
    process.exit(1);
});

// Start the server
startServer();

module.exports = app;
