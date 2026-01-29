const WeeklyReport = require('../models/WeeklyReport');
const User = require('../models/User');
const Task = require('../models/Task');
const Quiz = require('../models/Quiz');
const Flashcard = require('../models/Flashcard'); // Assuming connection
const vertexAIClient = require('../config/vertexAI');

/**
 * Generate Weekly Report for a User
 * Can be called manually or via Cron
 */
exports.generateWeeklyReport = async (req, res) => {
    try {
        // If called via API, use req.user.id. If internal (cron), pass userId as arg? 
        // For now adhering to API signature:
        const userId = req.user.id;
        const result = await generateReportForUser(userId);

        res.json({ success: true, report: result });
    } catch (error) {
        console.error('Report Generation Error:', error);
        res.status(500).json({ error: 'Failed to generate report' });
    }
};

/**
 * Internal function to generate report
 */
async function generateReportForUser(userId) {
    // 1. Calculate Date Range (Last 7 Days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    // 2. Aggregate Data
    // Tasks
    const completedTasks = await Task.countDocuments({
        userId,
        status: 'completed',
        updatedAt: { $gte: startDate, $lte: endDate }
    });
    const totalTasks = await Task.countDocuments({
        userId,
        createdAt: { $gte: startDate, $lte: endDate } // Or due date? Using created for now
    });

    // Quizzes
    const quizzes = await Quiz.find({
        userId,
        status: 'completed',
        completedAt: { $gte: startDate, $lte: endDate }
    });
    const avgScore = quizzes.length > 0
        ? quizzes.reduce((acc, q) => acc + q.score, 0) / quizzes.length
        : 0;

    // 3. AI Insights
    let aiInsights = {};
    if (vertexAIClient.isConfigured()) {
        const prompt = `Analyze this student's weekly performance:
        - Tasks Completed: ${completedTasks}/${totalTasks}
        - Quizzes Taken: ${quizzes.length}
        - Avg Quiz Score: ${avgScore.toFixed(1)}%
        
        Provide a JSON summary with:
        - summary: 2 sentence overview
        - suggestions: 3 bullet points for improvement
        - weeklyGrade: (A/B/C/D/F) based on effort
        `;

        const aiResponse = await vertexAIClient.generateWithFlash(prompt, "You are a supportive academic mentor.");
        const parsed = vertexAIClient.parseJSONResponse(aiResponse);
        if (parsed) aiInsights = parsed;
    }

    // 4. Save Report
    const report = new WeeklyReport({
        userId,
        weekStartDate: startDate,
        weekEndDate: endDate,
        metrics: {
            tasksCompleted: completedTasks,
            tasksPlanned: totalTasks,
            taskCompletionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
            quizzesTaken: quizzes.length,
            avgQuizScore: Math.round(avgScore)
        },
        aiInsights: {
            summary: aiInsights.summary || "Good effort this week!",
            suggestions: aiInsights.suggestions || ["Keep studying consistently."],
            weeklyGrade: aiInsights.weeklyGrade || "B"
        },
        status: 'generated',
        generatedAt: new Date()
    });

    await report.save();
    return report;
}
// Export internal function for Cron Service
exports.generateReportForUser = generateReportForUser;


exports.getReports = async (req, res) => {
    try {
        const reports = await WeeklyReport.find({ userId: req.params.userId })
            .sort({ weekStartDate: -1 });
        res.json(reports);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
};

exports.getReport = async (req, res) => {
    try {
        const report = await WeeklyReport.findById(req.params.id);
        if (!report) return res.status(404).json({ error: 'Report not found' });
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch report' });
    }
};
