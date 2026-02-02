"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Play, Pause, Square, Clock } from "lucide-react"
import api from "@/lib/api-client"

interface TaskItemProps {
    task: {
        _id: string
        title: string
        priority: "low" | "medium" | "high"
        status: "pending" | "in-progress" | "completed"
        estimatedMinutes?: number
        timer?: {
            isActive: boolean
            totalSeconds: number
        }
    }
    onStatusChange?: (taskId: string, status: string) => void
}

const priorityColors = {
    low: "bg-green-500",
    medium: "bg-yellow-500",
    high: "bg-red-500",
}

export function TaskItem({ task, onStatusChange }: TaskItemProps) {
    const [isTimerActive, setIsTimerActive] = useState(task.timer?.isActive || false)
    const [isLoading, setIsLoading] = useState(false)

    const handleComplete = async () => {
        setIsLoading(true)
        try {
            await api.updateTask(task._id, { status: "completed" })
            onStatusChange?.(task._id, "completed")
        } catch (error) {
            console.error("Failed to complete task:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleStartTimer = async () => {
        try {
            await api.startTask(task._id)
            setIsTimerActive(true)
            onStatusChange?.(task._id, "in-progress")
        } catch (error) {
            console.error("Failed to start timer:", error)
        }
    }

    const handlePauseTimer = async () => {
        try {
            await api.pauseTask(task._id)
            setIsTimerActive(false)
        } catch (error) {
            console.error("Failed to pause timer:", error)
        }
    }

    const handleStopTimer = async () => {
        try {
            await api.stopTask(task._id)
            setIsTimerActive(false)
            onStatusChange?.(task._id, "completed")
        } catch (error) {
            console.error("Failed to stop timer:", error)
        }
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, "0")}`
    }

    return (
        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors group">
            <Checkbox
                checked={task.status === "completed"}
                onCheckedChange={(checked) => {
                    if (checked) handleComplete()
                }}
                disabled={isLoading}
            />

            <div className={`h-2 w-2 rounded-full ${priorityColors[task.priority]}`} />

            <div className="flex-1 min-w-0">
                <p
                    className={`text-sm font-medium truncate ${task.status === "completed" ? "line-through text-muted-foreground" : ""
                        }`}
                >
                    {task.title}
                </p>
                {task.estimatedMinutes && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {task.estimatedMinutes} min
                    </p>
                )}
            </div>

            {/* Timer Controls */}
            {task.status !== "completed" && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!isTimerActive ? (
                        <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={handleStartTimer}
                        >
                            <Play className="h-3 w-3" />
                        </Button>
                    ) : (
                        <>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7"
                                onClick={handlePauseTimer}
                            >
                                <Pause className="h-3 w-3" />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 text-destructive"
                                onClick={handleStopTimer}
                            >
                                <Square className="h-3 w-3" />
                            </Button>
                        </>
                    )}
                </div>
            )}

            {/* Timer Display */}
            {task.timer?.totalSeconds ? (
                <span className="text-xs text-muted-foreground">
                    {formatTime(task.timer.totalSeconds)}
                </span>
            ) : null}
        </div>
    )
}
