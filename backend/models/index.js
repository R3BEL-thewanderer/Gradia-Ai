/**
 * GRADIA - Model Index
 * 
 * Central export for all MongoDB models
 */

const User = require('./User');
const Course = require('./Course');
const Task = require('./Task');
const Flashcard = require('./Flashcard');
const Quiz = require('./Quiz');
const Verification = require('./Verification');
const Payment = require('./Payment');
const WeeklyReport = require('./WeeklyReport');
const Admin = require('./Admin');
const Conversation = require('./Conversation');

module.exports = {
    User,
    Course,
    Task,
    Flashcard,
    Quiz,
    Verification,
    Payment,
    WeeklyReport,
    Admin,
    Conversation
};
