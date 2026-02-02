"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  CheckCircle,
  Circle,
  Loader2,
} from "lucide-react"
import api from "@/lib/api-client"
import { CreateTaskDialog } from "@/components/create-task-dialog"

interface Task {
  _id: string
  title: string
  dueDate: string
  priority: "low" | "medium" | "high"
  status: "pending" | "in_progress" | "completed"
  estimatedDuration?: number
  courseId?: string
}

const priorityColors = {
  low: "bg-chart-3",
  medium: "bg-chart-2",
  high: "bg-destructive",
}

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
]

export default function CalendarPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    setIsLoading(true)
    try {
      const data: any = await api.getTasks()
      const taskList = Array.isArray(data) ? data : (data?.tasks || [])
      setTasks(taskList)
    } catch (error) {
      console.error("Failed to load tasks:", error)
      setTasks([])
    } finally {
      setIsLoading(false)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()

    const days: (Date | null)[] = []

    for (let i = 0; i < startingDay; i++) {
      days.push(null)
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

    return days
  }

  const getTasksForDate = (date: Date | null) => {
    if (!date) return []
    return tasks.filter((task) => {
      if (!task.dueDate) return false
      const taskDate = new Date(task.dueDate)
      return (
        taskDate.getDate() === date.getDate() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getFullYear() === date.getFullYear()
      )
    })
  }

  const hasTasks = (date: Date | null) => {
    return getTasksForDate(date).length > 0
  }

  const isToday = (date: Date | null) => {
    if (!date) return false
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  const isSelected = (date: Date | null) => {
    if (!date || !selectedDate) return false
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    )
  }

  const isPast = (date: Date | null) => {
    if (!date) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date < today
  }

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today)
  }

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "completed" ? "pending" : "completed"
      await api.tasks.update(taskId, { status: newStatus })
      setTasks(prev => prev.map(t =>
        t._id === taskId ? { ...t, status: newStatus as any } : t
      ))
    } catch (error) {
      console.error("Failed to update task:", error)
    }
  }

  const days = getDaysInMonth(currentDate)
  const selectedDateTasks = getTasksForDate(selectedDate)

  // Get upcoming tasks (next 7 days)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)

  const upcomingTasks = tasks
    .filter(task => {
      if (!task.dueDate) return false
      const taskDate = new Date(task.dueDate)
      return taskDate >= today && taskDate <= nextWeek && task.status !== "completed"
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5)

  // Stats for this week
  const weekTasks = tasks.filter(task => {
    if (!task.dueDate) return false
    const taskDate = new Date(task.dueDate)
    return taskDate >= today && taskDate <= nextWeek
  })
  const completedThisWeek = weekTasks.filter(t => t.status === "completed").length
  const pendingThisWeek = weekTasks.filter(t => t.status === "pending").length
  const highPriorityThisWeek = weekTasks.filter(t => t.priority === "high").length

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-chart-3/10 flex items-center justify-center">
              <CalendarIcon className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Calendar</h1>
              <p className="text-sm text-muted-foreground">Manage your study schedule</p>
            </div>
          </div>
          <Button className="gap-2" onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2"
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-xl font-semibold min-w-[180px] text-center">
                  {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <Button variant="outline" size="icon" onClick={goToNextMonth}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <Button variant="ghost" size="sm" onClick={goToToday}>
                Today
              </Button>
            </CardHeader>
            <CardContent>
              {/* Days of week header */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {daysOfWeek.map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm font-medium text-muted-foreground py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-1">
                  {days.map((date, index) => (
                    <button
                      key={index}
                      onClick={() => date && setSelectedDate(date)}
                      disabled={!date}
                      className={`
                        relative h-14 rounded-lg text-sm transition-all duration-200
                        ${!date ? "invisible" : ""}
                        ${isSelected(date) ? "bg-primary text-primary-foreground" : "hover:bg-muted"}
                        ${isToday(date) && !isSelected(date) ? "bg-accent/20 text-accent font-semibold ring-2 ring-accent" : ""}
                        ${isPast(date) && !isSelected(date) && !isToday(date) ? "text-muted-foreground" : ""}
                      `}
                    >
                      {date && (
                        <>
                          <span className="absolute top-2 left-1/2 -translate-x-1/2">
                            {date.getDate()}
                          </span>
                          {hasTasks(date) && (
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-0.5">
                              {getTasksForDate(date).slice(0, 3).map((task, i) => (
                                <div
                                  key={i}
                                  className={`h-1.5 w-1.5 rounded-full ${isSelected(date) ? "bg-primary-foreground" : priorityColors[task.priority]
                                    }`}
                                />
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selected Date Tasks */}
          {selectedDate && (
            <motion.div
              key={selectedDate.toISOString()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </CardTitle>
                  {isToday(selectedDate) && (
                    <Badge variant="secondary">Today</Badge>
                  )}
                </CardHeader>
                <CardContent>
                  {selectedDateTasks.length > 0 ? (
                    <div className="space-y-3">
                      {selectedDateTasks.map((task) => (
                        <div
                          key={task._id}
                          className={`flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors ${task.status === "completed" ? "opacity-60" : ""
                            }`}
                        >
                          <button
                            onClick={() => toggleTaskStatus(task._id, task.status)}
                            className="shrink-0"
                          >
                            {task.status === "completed" ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <Circle className="h-5 w-5 text-muted-foreground hover:text-primary" />
                            )}
                          </button>
                          <div className="flex-1">
                            <p className={`font-medium ${task.status === "completed" ? "line-through" : ""}`}>
                              {task.title}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              {task.estimatedDuration && (
                                <>
                                  <Clock className="h-3 w-3" />
                                  <span>{task.estimatedDuration} min</span>
                                </>
                              )}
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className={`${task.priority === "high" ? "border-destructive text-destructive" :
                              task.priority === "medium" ? "border-chart-2 text-chart-2" :
                                "border-chart-3 text-chart-3"
                              }`}
                          >
                            {task.priority}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground mb-4">No tasks scheduled for this day</p>
                      <Button variant="outline" size="sm" onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Task
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          {/* Upcoming Tasks */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Upcoming Tasks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingTasks.length > 0 ? (
                upcomingTasks.map((task) => {
                  const taskDate = new Date(task.dueDate)
                  const isTaskToday = isToday(taskDate)

                  return (
                    <div
                      key={task._id}
                      className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0"
                    >
                      <div className={`h-2 w-2 rounded-full mt-2 ${priorityColors[task.priority]}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{task.title}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          {isTaskToday ? (
                            <Badge variant="secondary" className="text-xs h-5">Today</Badge>
                          ) : (
                            <span>
                              {taskDate.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          )}
                          {task.estimatedDuration && (
                            <>
                              <span>·</span>
                              <span>{task.estimatedDuration} min</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No upcoming tasks
                </p>
              )}
            </CardContent>
          </Card>

          {/* This Week Stats */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="text-sm">Completed</span>
                  </div>
                  <span className="font-medium">{completedThisWeek}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-chart-2" />
                    <span className="text-sm">Pending</span>
                  </div>
                  <span className="font-medium">{pendingThisWeek}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-destructive" />
                    <span className="text-sm">High Priority</span>
                  </div>
                  <span className="font-medium">{highPriorityThisWeek}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Create Task Dialog */}
      <CreateTaskDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onTaskCreated={(task) => {
          setTasks(prev => [...prev, task])
          setIsCreateDialogOpen(false)
        }}
      />
    </div>
  )
}
