const WeeklyReport = require('../models/WeeklyReport');
const User = require('../models/User');
const Task = require('../models/Task');
const vertexAIClient = require('../config/vertexAI');
const { generateReportPDF } = require('../utils/pdfGenerator');

/**
 * Generate Weekly Report for a User
 */
exports.generateWeeklyReport = async (req, res) => {
    try {
        const userId = req.user.id; // API call uses req.user
        // Allow optional date override for testing/backfill
        const weekStart = req.body.weekStartDate ? new Date(req.body.weekStartDate) : undefined;

        const result = await generateReportForUser(userId, weekStart);

        res.json({ success: true, report: result });
    } catch (error) {
        console.error('Report Generation Error:', error);
        res.status(500).json({ error: 'Failed to generate report' });
    }
};

/**
 * Internal function to generate report
 */
async function generateReportForUser(userId, customStartDate) {
    // 1. Calculate Date Range (Last 7 Days)
    const endDate = new Date();
    const startDate = customStartDate || new Date();
    if (!customStartDate) {
        startDate.setDate(startDate.getDate() - 7);
    } // else use provided start date

    // 2. Fetch Tasks
    const tasks = await Task.find({
        userId: userId,
        dueDate: {
            $gte: startDate,
            $lt: endDate
        }
    });

    // 3. Calculate Metrics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(1) : 0;

    // Calculate study hours from task timers (actualTimeSpent is in seconds)
    const totalStudySeconds = tasks.reduce((sum, task) => {
        return sum + (task.actualTimeSpent || 0);
    }, 0);
    const totalStudyHours = (totalStudySeconds / 3600).toFixed(1);

    // Subject Breakdown
    const subjectBreakdown = {};
    tasks.forEach(task => {
        const subject = task.subjectName || 'General';
        if (!subjectBreakdown[subject]) {
            subjectBreakdown[subject] = {
                totalTasks: 0,
                completedTasks: 0,
                studyHours: 0
            };
        }
        subjectBreakdown[subject].totalTasks++;
        if (task.status === 'completed') {
            subjectBreakdown[subject].completedTasks++;
        }
        subjectBreakdown[subject].studyHours += (task.actualTimeSpent || 0) / 3600;
    });

    // Round study hours in breakdown
    Object.keys(subjectBreakdown).forEach(subject => {
        subjectBreakdown[subject].studyHours = parseFloat(subjectBreakdown[subject].studyHours.toFixed(1));
    });

    // 4. Fetch AI Usage Data
    const user = await User.findById(userId);
    const aiUsage = {
        chatMessages: user.aiUsage?.chat?.weekly || 0,
        flashcardsGenerated: user.aiUsage?.flashcards?.weekly || 0,
        quizzesTaken: user.aiUsage?.quizzes?.weekly || 0,
        mindMapsCreated: user.aiUsage?.mindmaps?.weekly || 0
    };

    // 5. Generate AI Insights
    let aiInsights = {
        summary: "Keep analyzing your study habits to improve.",
        suggestions: ["Track your time consistently."],
        weeklyGrade: "N/A"
    };

    if (vertexAIClient.isConfigured()) {
        const prompt = `Analyze this student's weekly performance:
        - Total Study Hours: ${totalStudyHours}
        - Tasks Completed: ${completedTasks}/${totalTasks} (${completionRate}%)
        - Subject Breakdown: ${JSON.stringify(subjectBreakdown)}
        - AI Tools Used: ${JSON.stringify(aiUsage)}
        
        Generate a concise, encouraging weekly report with:
        1. A brief summary of the week (2-3 sentences)
        2. Top strength (1 sentence)
        3. Area for improvement (1 sentence)
        4. One specific, actionable recommendation for next week
        
        Output valid JSON with keys: summary, strengths, improvements, recommendations.`;

        try {
            const aiResponse = await vertexAIClient.generateWithFlash(prompt, "You are a supportive academic mentor.");
            const parsed = vertexAIClient.parseJSONResponse(aiResponse);
            if (parsed) aiInsights = parsed;
        } catch (e) {
            console.error("AI Insight Generation Failed:", e);
        }
    }

    // 6. Save Report
    const report = new WeeklyReport({
        userId: userId,
        weekStartDate: startDate,
        weekEndDate: endDate,
        metrics: {
            totalStudyHours: parseFloat(totalStudyHours),
            totalTasks: totalTasks,
            completedTasks: completedTasks,
            completionRate: parseFloat(completionRate),
            subjectBreakdown: subjectBreakdown,
            aiUsage: aiUsage
        },
        aiInsights: aiInsights,
        generatedAt: new Date()
    });

    await report.save();
    return report;
}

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

/**
 * Export Report as PDF
 */
exports.exportReportPDF = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const report = await WeeklyReport.findOne({ _id: id, userId: userId });
        if (!report) {
            return res.status(404).json({ success: false, error: 'Report not found' });
        }

        const pdfBuffer = await generateReportPDF(report);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="weekly-report-${report.weekStartDate.toISOString().split('T')[0]}.pdf"`);

        res.send(pdfBuffer);
    } catch (error) {
        console.error('PDF Export Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
