"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  BookOpen,
  Clock,
  Target,
  TrendingUp,
  MessageSquare,
  Layers,
  Network,
  ArrowRight,
  Flame,
  Star,
  Plus,
  Zap,
  Calendar,
  Sparkles,
  MoreVertical,
  CheckCircle2
} from "lucide-react"
import Link from "next/link"
import api from "@/lib/api-client"
import { CreateTaskDialog } from "@/components/create-task-dialog"

const aiTools = [
  {
    icon: MessageSquare,
    title: "AI Study Chat",
    description: "Instant homework help & concepts",
    href: "/dashboard/ai-chat",
    gradient: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-500",
  },
  {
    icon: Layers,
    title: "Smart Flashcards",
    description: "AI-generated study decks",
    href: "/dashboard/flashcards",
    gradient: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-500",
  },
  {
    icon: Target,
    title: "Adaptive Quiz",
    description: "Test knowledge & get analysis",
    href: "/dashboard/quiz",
    gradient: "from-orange-500/20 to-red-500/20",
    iconColor: "text-orange-500",
  },
  {
    icon: Network,
    title: "Mind Maps",
    description: "Visualize complex topics",
    href: "/dashboard/mindmap",
    gradient: "from-emerald-500/20 to-green-500/20",
    iconColor: "text-emerald-500",
  },
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false) // Set to false for demo

  // Initialize with demo data
  const [stats, setStats] = useState({
    totalSubjects: 5,
    studyHours: 45,
    quizzesCompleted: 12,
    overallProgress: 68,
    streak: 7,
  })

  const [courses, setCourses] = useState<any[]>([
    {
      _id: 'course-1',
      title: 'Data Structures & Algorithms',
      description: 'B.Tech CSE',
      progress: 75,
      subjects: [{ chapters: [{}, {}, {}] }],
    },
    {
      _id: 'course-2',
      title: 'Operating Systems',
      description: 'Core CS',
      progress: 60,
      subjects: [{ chapters: [{}, {}] }],
    },
    {
      _id: 'course-3',
      title: 'Database Management',
      description: 'DBMS',
      progress: 85,
      subjects: [{ chapters: [{}] }],
    },
  ])

  const [todaysTasks, setTodaysTasks] = useState<any[]>([
    {
      _id: 'task-1',
      title: 'Complete Binary Tree Assignment',
      priority: 'high',
      courseId: 'course-1',
    },
    {
      _id: 'task-2',
      title: 'Review SQL JOINs Chapter',
      priority: 'medium',
      courseId: 'course-3',
    },
    {
      _id: 'task-3',
      title: 'Practice Deadlock Problems',
      priority: 'medium',
      courseId: 'course-2',
    },
  ])

  // Fetch data on mount
  useEffect(() => {
    const loadDashboardData = async () => {
      setIsLoading(true)
      try {
        const [coursesData, tasksData, statsData] = await Promise.all([
          api.getCourses().catch(() => []),
          api.getTasks().catch(() => []),
          api.getUserStats().catch(() => ({})),
        ])

        setCourses(Array.isArray(coursesData) ? coursesData : [])

        // Filter for today's tasks
        const today = new Date().toDateString()
        const allTasks = Array.isArray(tasksData) ? tasksData : []
        const todayFiltered = allTasks.filter((task: any) => {
          const taskDate = new Date(task.dueDate).toDateString()
          return taskDate === today && task.status !== "completed"
        })
        setTodaysTasks(todayFiltered)

        // Set stats from API
        const statsResult = statsData || {}
        setStats({
          totalSubjects: Array.isArray(coursesData) ? coursesData.length : 0,
          studyHours: (statsResult as any).totalStudyTime ? Math.round((statsResult as any).totalStudyTime / 60) : 0,
          quizzesCompleted: (statsResult as any).quizzesTaken || 0,
          overallProgress: (statsResult as any).averageProgress || 0,
          streak: (statsResult as any).currentStreak || 0,
        })
      } catch (error) {
        console.error("Failed to load dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
  }

  const handleTaskCreated = (newTask: any) => {
    const today = new Date().toDateString()
    const taskDate = new Date(newTask.dueDate).toDateString()
    if (taskDate === today) {
      setTodaysTasks([...todaysTasks, newTask])
    }
  }

  const handleTaskStatusChange = async (taskId: string, status: string) => {
    // Optimistic update
    if (status === "completed") {
      setTodaysTasks(todaysTasks.filter((t) => t._id !== taskId))
    }
    try {
      await api.tasks.update(taskId, { status: status as any })
    } catch (error) {
      console.error("Failed to update task status", error)
      // Revert if failed (could reload tasks)
    }
  }

  const statsCards = [
    {
      icon: BookOpen,
      label: "Subjects",
      value: stats.totalSubjects.toString(),
      gradient: "from-blue-500 to-indigo-500"
    },
    {
      icon: Clock,
      label: "Study Hours",
      value: stats.studyHours.toString(),
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Target,
      label: "Quizzes",
      value: stats.quizzesCompleted.toString(),
      gradient: "from-orange-500 to-red-500"
    },
    {
      icon: Flame,
      label: "Streak",
      value: stats.streak.toString(),
      gradient: "from-emerald-500 to-green-500",
      suffix: " days"
    },
  ]

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 max-w-7xl mx-auto pb-8">
      {/* Header Section */}
      <motion.div variants={item} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
            {getGreeting()}, {user?.name?.split(" ")[0] || "Scholar"}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Let's make today productive. You have {todaysTasks.length} tasks and {courses.length} subjects.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => setIsCreateTaskOpen(true)} className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" /> New Task
          </Button>
        </div>
      </motion.div>

      {/* Main Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat) => (
          <Card key={stat.label} className="border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity`} />
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.gradient} text-white shadow-md`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                {stat.label === "Streak" && (
                  <Badge variant="outline" className="text-xs bg-background/50 backdrop-blur-sm border-0 shadow-sm">
                    <Flame className="h-3 w-3 mr-1 text-orange-500 fill-orange-500" />
                    Active
                  </Badge>
                )}
              </div>
              <div>
                <div className="text-3xl font-bold tracking-tight flex items-end gap-1">
                  {stat.value}
                  {stat.suffix && <span className="text-sm font-medium text-muted-foreground mb-1.5">{stat.suffix}</span>}
                </div>
                <p className="text-sm text-muted-foreground font-medium mt-1">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Continue Learning & AI Tools */}
        <div className="lg:col-span-2 space-y-8">

          {/* Continue Learning */}
          <motion.div variants={item}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Continue Learning
              </h2>
              <Link href="/dashboard/courses" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
                View all subjects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-0">
                {courses.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="h-16 w-16 rounded-2xl bg-muted mx-auto flex items-center justify-center mb-4">
                      <BookOpen className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="font-medium text-lg mb-2">No subjects yet</p>
                    <p className="text-muted-foreground mb-6">Start adding subjects to track your progress</p>
                    <Link href="/dashboard/courses">
                      <Button variant="outline">Add Subject</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {courses.slice(0, 3).map((course: any) => (
                      <div
                        key={course._id}
                        className="p-5 flex items-center gap-5 hover:bg-muted/30 transition-colors group cursor-pointer"
                      >
                        <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between mb-1">
                            <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">{course.title}</h3>
                            <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                              {course.subjects?.[0]?.chapters?.length || 0} chapters
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Progress value={course.progress || 15} className="h-2 rounded-full flex-1 bg-muted" />
                            <span className="text-xs font-medium text-muted-foreground w-8 text-right">
                              {course.progress || 15}%
                            </span>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Tools Grid */}
          <motion.div variants={item}>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              AI Study Lab
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {aiTools.map((tool) => (
                <Link key={tool.title} href={tool.href}>
                  <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 cursor-pointer h-full group relative overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                    <CardContent className="p-5 relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-3 rounded-xl bg-muted group-hover:bg-background/80 transition-colors ${tool.iconColor}`}>
                          <tool.icon className="h-6 w-6" />
                        </div>
                        <div className="h-8 w-8 rounded-full bg-background/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity -mr-2 -mt-2">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="font-semibold text-lg mb-1">{tool.title}</h3>
                      <p className="text-sm text-muted-foreground group-hover:text-foreground/80 transition-colors">{tool.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </motion.div>

        </div>

        {/* Right Column: Today's Tasks */}
        <motion.div variants={item} className="h-full">
          <div className="sticky top-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Today's Tasks
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setIsCreateTaskOpen(true)} className="text-primary hover:text-primary/80 hover:bg-primary/10">
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm min-h-[400px] max-h-[calc(100vh-12rem)] flex flex-col">
              <CardContent className="p-0 flex-1 overflow-y-auto">
                {todaysTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full py-12 px-6 text-center space-y-4">
                    <div className="h-24 w-24 rounded-full bg-muted/50 flex items-center justify-center">
                      <CheckCircle2 className="h-10 w-10 text-muted-foreground/30" />
                    </div>
                    <div>
                      <p className="font-medium text-lg">All caught up!</p>
                      <p className="text-sm text-muted-foreground">You have no pending tasks for today.</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsCreateTaskOpen(true)}>
                      Create Task
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {todaysTasks.map((task: any) => (
                      <div key={task._id} className="p-4 flex gap-3 hover:bg-muted/30 transition-colors group">
                        <button
                          onClick={() => handleTaskStatusChange(task._id, "completed")}
                          className="mt-1 h-5 w-5 rounded-full border-2 border-muted-foreground/30 hover:border-primary hover:bg-primary/10 transition-colors shrink-0"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm leading-none mb-1.5">{task.title}</p>
                          {task.courseId && (
                            <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-normal text-muted-foreground">
                              Subject
                            </Badge>
                          )}
                        </div>
                        <Badge variant={task.priority === "high" ? "destructive" : "outline"} className="h-5 text-[10px] capitalize">
                          {task.priority || "normal"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>

      <CreateTaskDialog
        open={isCreateTaskOpen}
        onOpenChange={setIsCreateTaskOpen}
        onTaskCreated={handleTaskCreated}
      />
    </motion.div>
  )
}
