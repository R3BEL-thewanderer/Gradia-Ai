import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Clock, Target, Award, Calendar, ChevronDown } from 'lucide-react';

const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState('week');

  const studyTimeData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.2 },
    { day: 'Wed', hours: 1.8 },
    { day: 'Thu', hours: 4.0 },
    { day: 'Fri', hours: 3.5 },
    { day: 'Sat', hours: 5.2 },
    { day: 'Sun', hours: 2.8 },
  ];

  const quizScoresData = [
    { quiz: 'Q1', score: 75 },
    { quiz: 'Q2', score: 82 },
    { quiz: 'Q3', score: 78 },
    { quiz: 'Q4', score: 88 },
    { quiz: 'Q5', score: 92 },
    { quiz: 'Q6', score: 85 },
  ];

  const flashcardMasteryData = [
    { name: 'New', value: 45, color: '#3b82f6' },
    { name: 'Learning', value: 82, color: '#eab308' },
    { name: 'Mastered', value: 156, color: '#22c55e' },
  ];

  const subjectProgress = [
    { subject: 'Biology', progress: 78, color: '#7FA1B5' },
    { subject: 'Chemistry', progress: 65, color: '#F4B23A' },
    { subject: 'Math', progress: 52, color: '#4a6b7a' },
    { subject: 'History', progress: 45, color: '#5a7b8a' },
  ];

  const achievements = [
    { id: 1, name: 'Week Warrior', description: '7-day study streak', icon: '🔥', unlocked: true },
    { id: 2, name: 'Flashcard Master', description: 'Mastered 100 cards', icon: '🎯', unlocked: true },
    { id: 3, name: 'Quiz Champion', description: 'Scored 90%+ on 5 quizzes', icon: '🏆', unlocked: false },
    { id: 4, name: 'Early Bird', description: 'Studied before 8am', icon: '🌅', unlocked: true },
  ];

  const stats = [
    { icon: Clock, label: 'Total Study Time', value: '124h', change: '+18%', color: 'text-[#7FA1B5]' },
    { icon: Target, label: 'Avg Quiz Score', value: '84%', change: '+7%', color: 'text-[#F4B23A]' },
    { icon: TrendingUp, label: 'Cards Mastered', value: '283', change: '+42', color: 'text-green-400' },
    { icon: Award, label: 'Achievements', value: '12', change: '+3', color: 'text-purple-400' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F6F7FB]">Analytics</h1>
          <p className="text-[rgba(246,247,251,0.6)]">Track your learning progress</p>
        </div>
        <div className="relative">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="appearance-none px-4 py-2.5 pr-10 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] text-sm focus:outline-none focus:border-[#F4B23A]"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgba(246,247,251,0.5)] pointer-events-none" />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-5 border border-[rgba(246,247,251,0.08)]"
          >
            <div className="flex items-center gap-3 mb-3">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-[rgba(246,247,251,0.6)] text-sm mb-1">{stat.label}</p>
            <div className="flex items-end gap-2">
              <p className="text-2xl font-bold text-[#F6F7FB]">{stat.value}</p>
              <p className="text-xs text-green-400 mb-1">{stat.change}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study Time Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
        >
          <h3 className="text-lg font-semibold text-[#F6F7FB] mb-6">Study Time (Hours)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={studyTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246,247,251,0.05)" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(246,247,251,0.5)', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(246,247,251,0.5)', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#243238',
                    border: '1px solid rgba(246,247,251,0.1)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#F6F7FB' }}
                  itemStyle={{ color: '#F4B23A' }}
                />
                <Line
                  type="monotone"
                  dataKey="hours"
                  stroke="#F4B23A"
                  strokeWidth={2}
                  dot={{ fill: '#F4B23A', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Quiz Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
        >
          <h3 className="text-lg font-semibold text-[#F6F7FB] mb-6">Quiz Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={quizScoresData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246,247,251,0.05)" />
                <XAxis
                  dataKey="quiz"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(246,247,251,0.5)', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(246,247,251,0.5)', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#243238',
                    border: '1px solid rgba(246,247,251,0.1)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#F6F7FB' }}
                  itemStyle={{ color: '#7FA1B5' }}
                />
                <Bar dataKey="score" fill="#7FA1B5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Flashcard Mastery & Subject Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Flashcard Mastery Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
        >
          <h3 className="text-lg font-semibold text-[#F6F7FB] mb-6">Flashcard Mastery</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={flashcardMasteryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {flashcardMasteryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#243238',
                    border: '1px solid rgba(246,247,251,0.1)',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4">
            {flashcardMasteryData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-[rgba(246,247,251,0.7)]">{item.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Subject Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="lg:col-span-2 bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
        >
          <h3 className="text-lg font-semibold text-[#F6F7FB] mb-6">Subject Progress</h3>
          <div className="space-y-5">
            {subjectProgress.map((subject) => (
              <div key={subject.subject}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[#F6F7FB] font-medium">{subject.subject}</span>
                  <span className="text-[rgba(246,247,251,0.6)] text-sm">{subject.progress}%</span>
                </div>
                <div className="h-3 bg-[rgba(246,247,251,0.1)] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${subject.progress}%` }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Achievements */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
      >
        <h3 className="text-lg font-semibold text-[#F6F7FB] mb-6">Achievements</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`p-4 rounded-xl border text-center ${
                achievement.unlocked
                  ? 'bg-[rgba(244,178,58,0.1)] border-[rgba(244,178,58,0.2)]'
                  : 'bg-[rgba(246,247,251,0.03)] border-[rgba(246,247,251,0.05)] opacity-50'
              }`}
            >
              <div className="text-3xl mb-2">{achievement.icon}</div>
              <p className={`font-medium text-sm ${achievement.unlocked ? 'text-[#F6F7FB]' : 'text-[rgba(246,247,251,0.5)]'}`}>
                {achievement.name}
              </p>
              <p className="text-xs text-[rgba(246,247,251,0.5)] mt-1">{achievement.description}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* AI Weekly Insight */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-gradient-to-r from-[rgba(244,178,58,0.15)] to-[rgba(127,161,181,0.15)] rounded-2xl p-6 border border-[rgba(244,178,58,0.2)]"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#F4B23A] flex items-center justify-center flex-shrink-0">
            <Calendar className="w-6 h-6 text-[#2B3C43]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#F6F7FB] mb-2">Weekly AI Insight</h3>
            <p className="text-[rgba(246,247,251,0.8)] text-sm leading-relaxed">
              Your study consistency has improved by 23% this week! You're most productive 
              on weekends - consider adding more challenging topics to your Saturday schedule. 
              Your Chemistry progress is lagging behind other subjects. I recommend dedicating 
              an extra 30 minutes daily to catch up.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;
