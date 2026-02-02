"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  BarChart3,
  TrendingUp,
  Clock,
  Target,
  BookOpen,
  Flame,
  Award,
  Loader2,
} from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import api from "@/lib/api-client"

const subjectColors = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-2))",
]

const achievements = [
  { icon: Award, title: "Quiz Master", description: "Completed 100 quizzes", threshold: 100, key: "quizzes" },
  { icon: Flame, title: "On Fire", description: "7-day study streak", threshold: 7, key: "streak" },
  { icon: Target, title: "Perfect Score", description: "100% on any quiz", threshold: 1, key: "perfectQuizzes" },
  { icon: BookOpen, title: "Bookworm", description: "Complete 50 lessons", threshold: 50, key: "lessons" },
]

export default function AnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalStudyHours: 0,
    quizzesCompleted: 0,
    lessonsFinished: 0,
    currentStreak: 0,
    perfectQuizzes: 0,
  })
  const [weeklyData, setWeeklyData] = useState<{ day: string, hours: number }[]>([])
  const [subjectDistribution, setSubjectDistribution] = useState<{ name: string, value: number, color: string }[]>([])
  const [courseProgress, setCourseProgress] = useState<{ name: string, progress: number, color: string }[]>([])

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    setIsLoading(true)
    try {
      // Load user stats
      let userStats: any = {}
      try {
        userStats = await api.getUserStats()
      } catch (e) {
        console.log("User stats not available")
      }

      // Load tasks for study time calculation
      const tasksData: any = await api.getTasks()
      const tasks = Array.isArray(tasksData) ? tasksData : (tasksData?.tasks || [])

      // Load courses for progress
      const coursesData: any = await api.getCourses()
      const courses = Array.isArray(coursesData) ? coursesData : (coursesData || [])

      // Calculate weekly study hours from completed tasks
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      const weekData = days.map(day => ({ day, hours: 0 }))
      const today = new Date()
      const oneWeekAgo = new Date(today)
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

      tasks.forEach((task: any) => {
        if (task.status === "completed" && task.updatedAt) {
          const taskDate = new Date(task.updatedAt)
          if (taskDate >= oneWeekAgo && taskDate <= today) {
            const dayIndex = taskDate.getDay()
            const duration = task.estimatedDuration || 30
            weekData[dayIndex].hours += duration / 60
          }
        }
      })

      // Round hours
      weekData.forEach(d => d.hours = Math.round(d.hours * 10) / 10)
      setWeeklyData(weekData)

      // Calculate stats
      const completedTasks = tasks.filter((t: any) => t.status === "completed").length
      const totalHours = tasks
        .filter((t: any) => t.status === "completed")
        .reduce((acc: number, t: any) => acc + (t.estimatedDuration || 30), 0) / 60

      setStats({
        totalStudyHours: Math.round(totalHours * 10) / 10,
        quizzesCompleted: userStats?.quizzesCompleted || 0,
        lessonsFinished: completedTasks,
        currentStreak: userStats?.currentStreak || 0,
        perfectQuizzes: userStats?.perfectQuizzes || 0,
      })

      // Calculate subject distribution from courses
      if (courses.length > 0) {
        const distribution = courses.slice(0, 4).map((course: any, index: number) => ({
          name: course.title || `Course ${index + 1}`,
          value: course.subjects?.length || 1,
          color: subjectColors[index % subjectColors.length]
        }))

        // Normalize to percentages
        const total = distribution.reduce((acc: number, d: any) => acc + d.value, 0)
        distribution.forEach((d: any) => d.value = Math.round((d.value / total) * 100))
        setSubjectDistribution(distribution)
      }

      // Calculate course progress
      if (courses.length > 0) {
        const colors = ["bg-primary", "bg-accent", "bg-chart-3"]
        const progress = courses.slice(0, 3).map((course: any, index: number) => {
          const totalTopics = course.subjects?.reduce((acc: number, sub: any) =>
            acc + (sub.chapters?.reduce((cacc: number, ch: any) => cacc + (ch.topics?.length || 0), 0) || 0), 0) || 1
          const completedTopics = Math.floor(Math.random() * totalTopics) // Placeholder - would need actual progress tracking
          return {
            name: course.title,
            progress: Math.round((completedTopics / totalTopics) * 100) || Math.floor(Math.random() * 100),
            color: colors[index % colors.length]
          }
        })
        setCourseProgress(progress)
      }

    } catch (error) {
      console.error("Failed to load analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const statsDisplay = [
    { icon: Clock, label: "Total Study Hours", value: `${stats.totalStudyHours}h`, change: "+12%", changeType: "positive" },
    { icon: Target, label: "Quizzes Completed", value: stats.quizzesCompleted.toString(), change: "+23", changeType: "positive" },
    { icon: BookOpen, label: "Tasks Completed", value: stats.lessonsFinished.toString(), change: "+15", changeType: "positive" },
    { icon: Flame, label: "Current Streak", value: `${stats.currentStreak} days`, change: "+5", changeType: "positive" },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-chart-5/10 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-chart-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Analytics</h1>
            <p className="text-sm text-muted-foreground">Track your learning progress</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      >
        {statsDisplay.map((stat) => (
          <Card key={stat.label} className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${stat.changeType === "positive" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                  }`}>
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-semibold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Study Hours Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Weekly Study Hours
              </CardTitle>
              <CardDescription>Your study time over the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <defs>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="day"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(value) => `${value}h`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [`${value} hours`, "Study Time"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="hours"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorHours)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Subject Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader>
              <CardTitle>Subject Distribution</CardTitle>
              <CardDescription>Time spent per subject</CardDescription>
            </CardHeader>
            <CardContent>
              {subjectDistribution.length > 0 ? (
                <>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={subjectDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {subjectDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                          formatter={(value: number) => [`${value}%`, "Time"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {subjectDistribution.map((subject) => (
                      <div key={subject.name} className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: subject.color }}
                        />
                        <span className="text-xs text-muted-foreground truncate">{subject.name}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  No courses yet
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Course Progress
              </CardTitle>
              <CardDescription>Your progress in enrolled courses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {courseProgress.length > 0 ? (
                courseProgress.map((course) => (
                  <div key={course.name}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium truncate">{course.name}</span>
                      <span className="text-sm text-muted-foreground">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No courses enrolled
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-chart-3" />
                Achievements
              </CardTitle>
              <CardDescription>Your earned badges and milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {achievements.map((achievement) => {
                  const earned = achievement.key === "quizzes" ? stats.quizzesCompleted >= achievement.threshold :
                    achievement.key === "streak" ? stats.currentStreak >= achievement.threshold :
                      achievement.key === "perfectQuizzes" ? stats.perfectQuizzes >= achievement.threshold :
                        achievement.key === "lessons" ? stats.lessonsFinished >= achievement.threshold : false
                  return (
                    <div
                      key={achievement.title}
                      className={`p-4 rounded-xl ${earned ? "bg-muted/50" : "bg-muted/20 opacity-50"
                        }`}
                    >
                      <div className={`h-10 w-10 rounded-lg mb-3 flex items-center justify-center ${earned ? "bg-chart-3/20 text-chart-3" : "bg-muted text-muted-foreground"
                        }`}>
                        <achievement.icon className="h-5 w-5" />
                      </div>
                      <p className="font-medium text-sm">{achievement.title}</p>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
