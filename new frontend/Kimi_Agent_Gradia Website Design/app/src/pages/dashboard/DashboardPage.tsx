import { useState, useEffect, lazy, Suspense } from 'react';
import {
  BookOpen,
  Flame,
  MessageSquare,
  Target,
  CheckCircle2,
  Clock,
  ChevronRight,
  Sparkles,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

// Lazy-load the chart component (recharts is 375KB)
const WeeklyChart = lazy(() => import('../../components/WeeklyChart'));

const DashboardPage = () => {
  const [greeting, setGreeting] = useState('');
  const [userName] = useState('John');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const stats = [
    { icon: BookOpen, label: 'Total Courses', value: '8', change: '+2 this month', color: 'bg-[#7FA1B5]' },
    { icon: Flame, label: 'Study Streak', value: '12 days', change: 'Personal best!', color: 'bg-[#F4B23A]' },
    { icon: MessageSquare, label: 'AI Chats', value: '47', change: '5 remaining today', color: 'bg-[#4a6b7a]' },
    { icon: Target, label: 'Focus Score', value: '87%', change: '+5% from last week', color: 'bg-[#5a7b8a]' },
  ];

  const tasks = [
    { id: 1, title: 'Review Biology Chapter 5', completed: false, priority: 'high', time: '9:00 AM' },
    { id: 2, title: 'Math Problem Set', completed: false, priority: 'medium', time: '11:00 AM' },
    { id: 3, title: 'Flashcard Review - Chemistry', completed: true, priority: 'low', time: '2:00 PM' },
    { id: 4, title: 'AI Chat - Physics doubts', completed: false, priority: 'high', time: '4:00 PM' },
  ];

  const recentCourses = [
    { id: 1, name: 'Biology 101', progress: 65, lastAccessed: '2 hours ago' },
    { id: 2, name: 'Advanced Mathematics', progress: 42, lastAccessed: '5 hours ago' },
    { id: 3, name: 'Chemistry Fundamentals', progress: 78, lastAccessed: '1 day ago' },
  ];

  const weeklyData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.2 },
    { day: 'Wed', hours: 1.8 },
    { day: 'Thu', hours: 4.0 },
    { day: 'Fri', hours: 3.5 },
    { day: 'Sat', hours: 5.2 },
    { day: 'Sun', hours: 2.8 },
  ];

  const quickActions = [
    { icon: MessageSquare, label: 'AI Chat', color: 'bg-[#7FA1B5]', path: '/dashboard/ai-chat' },
    { icon: Sparkles, label: 'Flashcards', color: 'bg-[#F4B23A]', path: '/dashboard/flashcards' },
    { icon: Target, label: 'Take Quiz', color: 'bg-[#4a6b7a]', path: '/dashboard/quiz' },
    { icon: TrendingUp, label: 'Mind Map', color: 'bg-[#5a7b8a]', path: '/dashboard/mindmap' },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-200 bg-red-500/20 border-red-400/30';
      case 'medium':
        return 'text-yellow-200 bg-yellow-500/20 border-yellow-400/30';
      case 'low':
        return 'text-green-200 bg-green-500/20 border-green-400/30';
      default:
        return 'text-gray-200 bg-gray-500/20 border-gray-400/30';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#F6F7FB] mb-2">
          {greeting}, {userName}!
        </h1>
        <p className="text-[rgba(246,247,251,0.75)]">
          Here's what's happening with your learning journey today.
        </p>
      </div>

      {/* Stats grid - CSS animations instead of framer-motion */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-5 border border-[rgba(246,247,251,0.08)] animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-[#F6F7FB]" />
              </div>
            </div>
            <p className="text-[rgba(246,247,251,0.75)] text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-[#F6F7FB] mb-1">{stat.value}</p>
            <p className="text-xs text-[rgba(246,247,251,0.75)]">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <div
          className="lg:col-span-2 bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)] animate-slide-up"
          style={{ animationDelay: '400ms' }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#F6F7FB]">Today's Tasks</h2>
            <button className="text-sm text-[#F4B23A] hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${task.completed
                  ? 'bg-[rgba(246,247,251,0.03)] border-[rgba(246,247,251,0.05)]'
                  : 'bg-[rgba(246,247,251,0.05)] border-[rgba(246,247,251,0.1)]'
                  }`}
              >
                <button
                  aria-label={task.completed ? `Mark ${task.title} as incomplete` : `Mark ${task.title} as complete`}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed
                    ? 'bg-green-500 border-green-500'
                    : 'border-[rgba(246,247,251,0.3)] hover:border-[#F4B23A]'
                    }`}
                >
                  {task.completed && <CheckCircle2 className="w-4 h-4 text-white" />}
                </button>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${task.completed ? 'text-[rgba(246,247,251,0.75)] line-through' : 'text-[#F6F7FB]'}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-[rgba(246,247,251,0.75)]">
                      <Clock className="w-3 h-3" />
                      {task.time}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize border ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)] animate-slide-up"
          style={{ animationDelay: '500ms' }}
        >
          <h2 className="text-lg font-semibold text-[#F6F7FB] mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <a
                key={action.label}
                href={action.path}
                className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.08)] hover:bg-[rgba(246,247,251,0.08)] hover:border-[rgba(246,247,251,0.15)] transition-all group"
              >
                <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                  <action.icon className="w-6 h-6 text-[#F6F7FB]" />
                </div>
                <span className="text-sm text-[rgba(246,247,251,0.8)]">{action.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Continue Learning & Weekly Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Continue Learning */}
        <div
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)] animate-slide-up"
          style={{ animationDelay: '600ms' }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#F6F7FB]">Continue Learning</h2>
            <button className="text-sm text-[#F4B23A] hover:underline">View all</button>
          </div>

          <div className="space-y-4">
            {recentCourses.map((course) => (
              <div key={course.id} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[rgba(127,161,181,0.2)] flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-[#7FA1B5]" />
                </div>
                <div className="flex-1">
                  <p className="text-[#F6F7FB] font-medium text-sm">{course.name}</p>
                  <p className="text-xs text-[rgba(246,247,251,0.75)]">{course.lastAccessed}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-[#F4B23A]">{course.progress}%</p>
                  <div className="w-20 h-1.5 bg-[rgba(246,247,251,0.1)] rounded-full mt-1">
                    <div
                      className="h-full bg-[#F4B23A] rounded-full"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Progress Chart - lazy loaded */}
        <div
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)] animate-slide-up"
          style={{ animationDelay: '700ms' }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#F6F7FB]">Weekly Progress</h2>
            <div className="flex items-center gap-2 text-sm text-[rgba(246,247,251,0.75)]">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span>+12% vs last week</span>
            </div>
          </div>

          <div className="h-48">
            <Suspense fallback={
              <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-2 border-[#F4B23A] border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <WeeklyChart data={weeklyData} />
            </Suspense>
          </div>
        </div>
      </div>

      {/* AI Weekly Insight */}
      <div
        className="bg-gradient-to-r from-[rgba(244,178,58,0.15)] to-[rgba(127,161,181,0.15)] rounded-2xl p-6 border border-[rgba(244,178,58,0.2)] animate-slide-up"
        style={{ animationDelay: '800ms' }}
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#F4B23A] flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-[#2B3C43]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#F6F7FB] mb-2">AI Weekly Insight</h3>
            <p className="text-[rgba(246,247,251,0.8)] text-sm leading-relaxed">
              Great progress this week! Your Biology flashcard mastery increased by 23%.
              Consider spending more time on Chemistry - your quiz scores suggest room for improvement.
              I've scheduled extra review sessions for you.
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      <div
        className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)] animate-slide-up"
        style={{ animationDelay: '900ms' }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-[#F6F7FB]">Upcoming Deadlines</h2>
          <button className="text-sm text-[#F4B23A] hover:underline">View calendar</button>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-xl bg-[rgba(244,178,58,0.08)] border border-[rgba(244,178,58,0.15)]">
          <AlertCircle className="w-5 h-5 text-[#F4B23A]" />
          <div className="flex-1">
            <p className="text-[#F6F7FB] font-medium text-sm">Biology Midterm Exam</p>
            <p className="text-xs text-[rgba(246,247,251,0.75)]">Due in 3 days</p>
          </div>
          <button className="px-4 py-2 rounded-lg bg-[#F4B23A] text-[#2B3C43] text-sm font-medium hover:bg-[#e5a335] transition-colors">
            Prepare
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
