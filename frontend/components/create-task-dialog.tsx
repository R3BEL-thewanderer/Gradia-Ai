"use client"

import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus, Loader2 } from "lucide-react"
import api from "@/lib/api-client"

interface CreateTaskDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onTaskCreated: (task: any) => void
}

export function CreateTaskDialog({
    open,
    onOpenChange,
    onTaskCreated,
}: CreateTaskDialogProps) {
    const [taskType, setTaskType] = useState<"general" | "subject">("general")
    const [isLoading, setIsLoading] = useState(false)
    const [isCreating, setIsCreating] = useState<"subject" | "chapter" | "topic" | null>(null)
    const [courses, setCourses] = useState<any[]>([])
    const [chapters, setChapters] = useState<any[]>([])
    const [topics, setTopics] = useState<any[]>([])

    const [newItemName, setNewItemName] = useState("")

    const [formData, setFormData] = useState({
        title: "",
        dueDate: new Date().toISOString().split("T")[0],
        priority: "medium",
        estimatedMinutes: 30,
        courseId: "",
        chapterId: "",
        topicId: "",
    })

    // Load courses when dialog opens
    useEffect(() => {
        if (open) {
            loadCourses()
            setChapters([])
            setTopics([])
            setIsCreating(null)
            setNewItemName("")
        }
    }, [open])

    const loadCourses = async () => {
        try {
            const data = await api.getCourses()
            setCourses(Array.isArray(data) ? data : [])
        } catch {
            setCourses([])
        }
    }

    // Load chapters when subject is selected
    useEffect(() => {
        if (formData.courseId) {
            const selectedCourse = courses.find(c => c._id === formData.courseId)
            if (selectedCourse?.subjects?.[0]?.chapters) {
                setChapters(selectedCourse.subjects[0].chapters)
            } else {
                setChapters([])
            }
            setTopics([])
        }
    }, [formData.courseId, courses])

    // Load topics when chapter is selected
    useEffect(() => {
        if (formData.chapterId) {
            const selectedChapter = chapters.find(c => c._id === formData.chapterId)
            if (selectedChapter?.topics) {
                setTopics(selectedChapter.topics)
            } else {
                setTopics([])
            }
        }
    }, [formData.chapterId, chapters])

    const handleCreateItem = async (type: "subject" | "chapter" | "topic") => {
        if (!newItemName.trim()) return
        setIsLoading(true)

        try {
            if (type === "subject") {
                const newCourse = await api.courses.create({ title: newItemName.trim() })
                setCourses(prev => [...prev, newCourse])
                setFormData(prev => ({ ...prev, courseId: newCourse._id, chapterId: "", topicId: "" }))
                setChapters(newCourse.subjects?.[0]?.chapters || [])
                setTopics([])
            } else if (type === "chapter" && formData.courseId) {
                const course = courses.find(c => c._id === formData.courseId)
                const subjectId = course?.subjects?.[0]?._id
                if (subjectId) {
                    const updatedCourse = await api.courses.addChapter(
                        formData.courseId,
                        subjectId,
                        { title: newItemName.trim() }
                    )
                    const newChapters = updatedCourse?.subjects?.[0]?.chapters || []
                    setChapters(newChapters)
                    const newChapter = newChapters[newChapters.length - 1]
                    if (newChapter) {
                        setFormData(prev => ({ ...prev, chapterId: newChapter._id, topicId: "" }))
                        setTopics(newChapter.topics || [])
                    }
                    setCourses(prev => prev.map(c => c._id === formData.courseId ? updatedCourse : c))
                }
            } else if (type === "topic" && formData.courseId && formData.chapterId) {
                const course = courses.find(c => c._id === formData.courseId)
                const subjectId = course?.subjects?.[0]?._id
                if (subjectId) {
                    const updatedCourse = await api.courses.addTopic(
                        formData.courseId,
                        subjectId,
                        formData.chapterId,
                        { title: newItemName.trim() }
                    )
                    const updatedChapter = updatedCourse?.subjects?.[0]?.chapters?.find(
                        (ch: any) => ch._id === formData.chapterId
                    )
                    const newTopics = updatedChapter?.topics || []
                    setTopics(newTopics)
                    const newTopic = newTopics[newTopics.length - 1]
                    if (newTopic) {
                        setFormData(prev => ({ ...prev, topicId: newTopic._id }))
                    }
                    setCourses(prev => prev.map(c => c._id === formData.courseId ? updatedCourse : c))
                    setChapters(updatedCourse?.subjects?.[0]?.chapters || [])
                }
            }

            setNewItemName("")
            setIsCreating(null)
        } catch (error) {
            console.error(`Failed to create ${type}:`, error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const taskData: any = {
                title: formData.title,
                dueDate: formData.dueDate,
                priority: formData.priority,
                estimatedDuration: formData.estimatedMinutes,
            }

            if (taskType === "subject") {
                if (formData.courseId) taskData.courseId = formData.courseId
                if (formData.chapterId) taskData.chapterId = formData.chapterId
                if (formData.topicId) taskData.topicId = formData.topicId
            }

            const response = await api.createTask(taskData)
            onTaskCreated(response)
            onOpenChange(false)

            // Reset form
            setFormData({
                title: "",
                dueDate: new Date().toISOString().split("T")[0],
                priority: "medium",
                estimatedMinutes: 30,
                courseId: "",
                chapterId: "",
                topicId: "",
            })
            setTaskType("general")
        } catch (error) {
            console.error("Failed to create task:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const today = new Date().toISOString().split("T")[0]

    const renderSelectWithCreate = (
        type: "subject" | "chapter" | "topic",
        label: string,
        items: any[],
        value: string,
        onChange: (val: string) => void,
        placeholder: string,
        optional = false
    ) => (
        <div className="space-y-2">
            <Label>{label}{optional && " (Optional)"}</Label>
            {isCreating === type ? (
                <div className="flex items-center gap-2">
                    <Input
                        placeholder={`Enter ${type} name`}
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="flex-1"
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault()
                                handleCreateItem(type)
                            }
                            if (e.key === "Escape") {
                                setIsCreating(null)
                                setNewItemName("")
                            }
                        }}
                    />
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => handleCreateItem(type)}
                        disabled={isLoading || !newItemName.trim()}
                    >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            setIsCreating(null)
                            setNewItemName("")
                        }}
                    >
                        ✕
                    </Button>
                </div>
            ) : (
                <div className="flex items-center gap-2">
                    <Select value={value} onValueChange={onChange}>
                        <SelectTrigger className="flex-1">
                            <SelectValue placeholder={items.length ? placeholder : `No ${type}s yet`} />
                        </SelectTrigger>
                        <SelectContent>
                            {items.filter((item: any) => item._id).map((item: any, idx: number) => (
                                <SelectItem key={`${type}-${item._id}-${idx}`} value={item._id}>
                                    {item.title || item.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        onClick={() => {
                            setIsCreating(type)
                            setNewItemName("")
                        }}
                        title={`Create new ${type}`}
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>
            )}
        </div>
    )

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Create New Task</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Task Type Toggle */}
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant={taskType === "general" ? "default" : "outline"}
                            onClick={() => setTaskType("general")}
                            className="flex-1"
                        >
                            General Task
                        </Button>
                        <Button
                            type="button"
                            variant={taskType === "subject" ? "default" : "outline"}
                            onClick={() => setTaskType("subject")}
                            className="flex-1"
                        >
                            Subject-Specific
                        </Button>
                    </div>

                    {/* Task Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Task Title</Label>
                        <Input
                            id="title"
                            placeholder="Complete Chapter 3 exercises"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    {/* Subject-Specific Options */}
                    {taskType === "subject" && (
                        <div className="space-y-4 p-3 rounded-lg bg-muted/30">
                            {renderSelectWithCreate(
                                "subject",
                                "Subject",
                                courses,
                                formData.courseId,
                                (val) => setFormData({ ...formData, courseId: val, chapterId: "", topicId: "" }),
                                "Select subject"
                            )}

                            {formData.courseId && renderSelectWithCreate(
                                "chapter",
                                "Chapter",
                                chapters,
                                formData.chapterId,
                                (val) => setFormData({ ...formData, chapterId: val, topicId: "" }),
                                "Select chapter",
                                true
                            )}

                            {formData.chapterId && renderSelectWithCreate(
                                "topic",
                                "Topic",
                                topics,
                                formData.topicId,
                                (val) => setFormData({ ...formData, topicId: val }),
                                "Select topic",
                                true
                            )}
                        </div>
                    )}

                    {/* Due Date */}
                    <div className="space-y-2">
                        <Label htmlFor="dueDate">Due Date</Label>
                        <Input
                            id="dueDate"
                            type="date"
                            min={today}
                            value={formData.dueDate}
                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                            required
                        />
                    </div>

                    {/* Priority */}
                    <div className="space-y-2">
                        <Label htmlFor="priority">Priority</Label>
                        <Select
                            value={formData.priority}
                            onValueChange={(value) => setFormData({ ...formData, priority: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Estimated Time */}
                    <div className="space-y-2">
                        <Label htmlFor="estimatedMinutes">Estimated Time (minutes)</Label>
                        <Input
                            id="estimatedMinutes"
                            type="number"
                            min="5"
                            step="5"
                            value={formData.estimatedMinutes}
                            onChange={(e) => setFormData({
                                ...formData,
                                estimatedMinutes: parseInt(e.target.value) || 30,
                            })}
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Creating...
                                </>
                            ) : (
                                "Create Task"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
