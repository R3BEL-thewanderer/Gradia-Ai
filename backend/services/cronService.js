const cron = require('node-cron');
const User = require('../models/User');
const reportController = require('../controllers/reportController');

/**
 * Initialize Cron Jobs
 */
const initCronJobs = () => {
    console.log('⏰ Initializing Cron Jobs...');

    // Weekly Report Generation
    // Schedule: Every Sunday at 9:00 PM (21:00)
    // Cron syntax: Minute Hour DayMonth Month DayWeek
    cron.schedule('0 21 * * 0', async () => {
        console.log('🔄 Starting Weekly Report Generation Job...');

        try {
            // Find all active users
            const users = await User.find({ isVerified: true }); // Or active status
            console.log(`📊 Generating reports for ${users.length} users...`);

            let count = 0;
            for (const user of users) {
                try {
                    await reportController.generateReportForUser(user._id);
                    count++;
                } catch (err) {
                    console.error(`❌ Failed to generate report for user ${user._id}:`, err.message);
                }
            }

            console.log(`✅ Weekly Report Job Completed. Generated ${count}/${users.length} reports.`);

        } catch (error) {
            console.error('❌ Weekly Report Job Failed:', error);
        }
    }, {
        scheduled: true,
        timezone: "Asia/Kolkata" // IST
    });

    console.log('✅ Cron Jobs Scheduled: [Weekly Report - Sun 9PM IST]');
};

module.exports = initCronJobs;
