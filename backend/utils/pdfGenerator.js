const PDFDocument = require('pdfkit');

async function generateReportPDF(report) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });

            // Header
            doc.fontSize(24).text('Gradia Weekly Report', { align: 'center' });
            doc.moveDown();

            const weekStart = report.weekStartDate.toLocaleDateString();
            const weekEnd = report.weekEndDate.toLocaleDateString();
            doc.fontSize(12).text(`Week of ${weekStart} - ${weekEnd}`, { align: 'center' });
            doc.moveDown(2);

            // Summary Metrics
            doc.fontSize(16).text('Summary', { underline: true });
            doc.moveDown();

            doc.fontSize(12);
            doc.text(`Total Study Hours: ${report.metrics.totalStudyHours} hours`);
            doc.text(`Tasks Completed: ${report.metrics.completedTasks}/${report.metrics.totalTasks} (${report.metrics.completionRate}%)`);
            doc.moveDown();

            // Subject Breakdown
            doc.fontSize(16).text('Subject Breakdown', { underline: true });
            doc.moveDown();

            const subjects = report.metrics.subjectBreakdown;
            if (Object.keys(subjects).length > 0) {
                Object.keys(subjects).forEach(subject => {
                    const data = subjects[subject];
                    doc.fontSize(12).text(`${subject}:`);
                    doc.fontSize(10)
                        .text(`  • Tasks: ${data.completedTasks}/${data.totalTasks}`, { indent: 20 })
                        .text(`  • Study Hours: ${data.studyHours}h`, { indent: 20 });
                    doc.moveDown(0.5);
                });
            } else {
                doc.fontSize(12).text('No subject data available.');
            }
            doc.moveDown();

            // AI Usage
            doc.fontSize(16).text('AI Tool Usage', { underline: true });
            doc.moveDown();

            const aiUsage = report.metrics.aiUsage;
            doc.fontSize(12);
            doc.text(`• Chat Messages: ${aiUsage.chatMessages}`);
            doc.text(`• Flashcards Generated: ${aiUsage.flashcardsGenerated}`);
            doc.text(`• Quizzes Taken: ${aiUsage.quizzesTaken}`);
            doc.text(`• Mind Maps Created: ${aiUsage.mindMapsCreated}`);
            doc.moveDown(2);

            // AI Insights
            doc.fontSize(16).text('AI Insights & Recommendations', { underline: true });
            doc.moveDown();

            if (report.aiInsights && report.aiInsights.summary) {
                doc.fontSize(11).text(report.aiInsights.summary, { align: 'justify' });
            } else {
                doc.fontSize(11).text('No AI insights generated for this week.');
            }
            doc.moveDown();

            // Footer
            doc.fontSize(8).text(`Generated on ${new Date().toLocaleString()}`, {
                align: 'center',
                color: 'gray'
            });

            doc.end();

        } catch (error) {
            reject(error);
        }
    });
}

module.exports = { generateReportPDF };
