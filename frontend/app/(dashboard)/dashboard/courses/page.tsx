"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  BookOpen,
  Search,
  Plus,
  ChevronRight,
  ChevronDown,
  FileText,
  Folder,
  Trash2,
  Edit,
  Loader2,
  MoreVertical,
  Library,
  GraduationCap
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import api from "@/lib/api-client"

import { Course, Subject, Chapter, Topic } from "@/lib/api-client"

interface CourseWithColor extends Course {
  color?: string
}

const gradients = [
  "from-blue-500/20 to-cyan-500/20",
  "from-purple-500/20 to-pink-500/20",
  "from-orange-500/20 to-red-500/20",
  "from-emerald-500/20 to-green-500/20",
  "from-indigo-500/20 to-violet-500/20",
]

export default function CoursesPage() {
  // Initialize with demo data
  const [courses, setCourses] = useState<CourseWithColor[]>([
    {
      _id: 'course-1',
      title: 'Data Structures & Algorithms',
      description: 'B.Tech CSE Semester 4',
      progress: 75,
      totalStudyTime: 4520,
      color: gradients[0],
      subjects: [{
        _id: 'sub-1',
        name: 'DSA',
        chapters: [
          {
            _id: 'ch-1',
            title: 'Arrays & Linked Lists',
            topics: [
              { _id: 't-1', title: 'Array Operations', completed: true },
              { _id: 't-2', title: 'Linked List Implementation', completed: true },
              { _id: 't-3', title: 'Doubly Linked Lists', completed: false },
            ],
          },
          {
            _id: 'ch-2',
            title: 'Trees & Graphs',
            topics: [
              { _id: 't-4', title: 'Binary Trees', completed: true },
              { _id: 't-5', title: 'Graph Traversal (BFS/DFS)', completed: false },
            ],
          },
          {
            _id: 'ch-3',
            title: 'Sorting Algorithms',
            topics: [
              { _id: 't-6', title: 'Quick Sort', completed: false },
              { _id: 't-7', title: 'Merge Sort', completed: false },
            ],
          },
        ],
      }],
    },
    {
      _id: 'course-2',
      title: 'Operating Systems',
      description: 'Core CS Fundamentals',
      progress: 60,
      totalStudyTime: 2180,
      color: gradients[1],
      subjects: [{
        _id: 'sub-2',
        name: 'OS',
        chapters: [
          {
            _id: 'ch-4',
            title: 'Process Management',
            topics: [
              { _id: 't-8', title: 'Process Scheduling', completed: true },
              { _id: 't-9', title: 'Deadlocks', completed: false },
            ],
          },
          {
            _id: 'ch-5',
            title: 'Memory Management',
            topics: [
              { _id: 't-10', title: 'Virtual Memory', completed: false },
              { _id: 't-11', title: 'Paging & Segmentation', completed: false },
            ],
          },
        ],
      }],
    },
    {
      _id: 'course-3',
      title: 'Database Management',
      description: 'DBMS & SQL',
      progress: 85,
      totalStudyTime: 3200,
      color: gradients[2],
      subjects: [{
        _id: 'sub-3',
        name: 'DBMS',
        chapters: [
          {
            _id: 'ch-6',
            title: 'SQL Fundamentals',
            topics: [
              { _id: 't-12', title: 'SELECT Queries', completed: true },
              { _id: 't-13', title: 'JOINs & Subqueries', completed: true },
            ],
          },
        ],
      }],
    },
    {
      _id: 'course-4',
      title: 'Calculus',
      description: 'Engineering Mathematics III',
      progress: 45,
      totalStudyTime: 1800,
      color: gradients[3],
      subjects: [{
        _id: 'sub-4',
        name: 'Calculus',
        chapters: [
          {
            _id: 'ch-7',
            title: 'Differential Equations',
            topics: [
              { _id: 't-14', title: 'First Order ODEs', completed: true },
              { _id: 't-15', title: 'Second Order ODEs', completed: false },
            ],
          },
        ],
      }],
    },
  ])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false) // Set to false for demo
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set(['course-1'])) // First course expanded
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set(['ch-1'])) // First chapter expanded

  // Dialog states
  const [isCreatingCourse, setIsCreatingCourse] = useState(false)
  const [newCourseName, setNewCourseName] = useState("")
  const [newCourseDescription, setNewCourseDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Chapter/Topic creation
  const [creatingChapterFor, setCreatingChapterFor] = useState<{ courseId: string, subjectId: string } | null>(null)
  const [newChapterName, setNewChapterName] = useState("")
  const [creatingTopicFor, setCreatingTopicFor] = useState<{ courseId: string, subjectId: string, chapterId: string } | null>(null)
  const [newTopicName, setNewTopicName] = useState("")

  useEffect(() => {
    // Skip loading for demo mode
    // loadCourses()
  }, [])

  const loadCourses = async () => {
    setIsLoading(true)
    try {
      const response: any = await api.getCourses()
      const courseList = response?.data?.courses || response?.courses || (Array.isArray(response) ? response : [])

      const normalizedCourses = courseList.map((c: any, index: number) => ({
        ...c,
        _id: c._id || c.id || `temp-${Date.now()}-${Math.random()}`,
        color: gradients[index % gradients.length]
      }))
      setCourses(normalizedCourses)
    } catch (error) {
      console.error("Failed to load courses:", error)
      setCourses([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCourse = async () => {
    if (!newCourseName.trim()) return
    setIsSubmitting(true)
    try {
      const courseResponse: any = await api.courses.create({
        title: newCourseName.trim(),
        description: newCourseDescription.trim()
      })
      const newCourse = courseResponse?.data?.course || courseResponse?.course || courseResponse
      const courseId = newCourse?._id || newCourse?.id

      if (courseId) {
        try {
          await api.courses.addSubject(courseId, { name: newCourseName.trim() })
        } catch (subjectError) {
          console.log("Failed to create default subject:", subjectError)
        }
      }

      await loadCourses()
      setNewCourseName("")
      setNewCourseDescription("")
      setIsCreatingCourse(false)
    } catch (error) {
      console.error("Failed to create course:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateChapter = async () => {
    if (!newChapterName.trim() || !creatingChapterFor) return

    setIsSubmitting(true)
    try {
      let subjectId = creatingChapterFor.subjectId

      if (!subjectId) {
        const course = courses.find(c => c._id === creatingChapterFor.courseId)
        const subjectResponse: any = await api.courses.addSubject(
          creatingChapterFor.courseId,
          { name: course?.title || "Default Subject" }
        )
        subjectId = subjectResponse?.data?.subject?._id || subjectResponse?.subject?._id || subjectResponse?._id
      }

      await api.courses.addChapter(
        creatingChapterFor.courseId,
        subjectId,
        { title: newChapterName.trim() }
      )
      await loadCourses()
      setNewChapterName("")
      setCreatingChapterFor(null)
    } catch (error: any) {
      console.error("Failed to create chapter:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateTopic = async () => {
    if (!newTopicName.trim() || !creatingTopicFor) return
    setIsSubmitting(true)
    try {
      const updatedCourse = await api.courses.addTopic(
        creatingTopicFor.courseId,
        creatingTopicFor.subjectId,
        creatingTopicFor.chapterId,
        { title: newTopicName.trim() }
      )
      // Update local state preserving color
      setCourses(prev => prev.map(c => {
        if (c._id === creatingTopicFor.courseId) {
          return { ...updatedCourse, color: c.color }
        }
        return c
      }))
      setNewTopicName("")
      setCreatingTopicFor(null)
    } catch (error) {
      console.error("Failed to create topic:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Are you sure you want to delete this subject?")) return
    try {
      await api.courses.delete(courseId)
      setCourses(prev => prev.filter(c => c._id !== courseId))
    } catch (error: any) {
      console.error("Failed to delete course:", error)
    }
  }

  const toggleCourse = (courseId: string) => {
    // Only expand strictly if clicking, keeping accordion style if preferred
    // For now we allow multiple open
    setExpandedCourses(prev => {
      const newSet = new Set(prev)
      if (newSet.has(courseId)) {
        newSet.delete(courseId)
      } else {
        newSet.add(courseId)
      }
      return newSet
    })
  }

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev => {
      const newSet = new Set(prev)
      if (newSet.has(chapterId)) {
        newSet.delete(chapterId)
      } else {
        newSet.add(chapterId)
      }
      return newSet
    })
  }

  const filteredCourses = courses.filter(course =>
    (course.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalChapters = courses.reduce((acc, c) =>
    acc + (c.subjects?.[0]?.chapters?.length || 0), 0
  )

  return (
    <div className="max-w-7xl mx-auto pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Subjects</h1>
          <p className="text-muted-foreground mt-1">Manage courses, chapters, and topics.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-64 bg-card"
            />
          </div>
          <Dialog open={isCreatingCourse} onOpenChange={setIsCreatingCourse}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" /> Add Subject
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Subject</DialogTitle>
                <DialogDescription>
                  Add a new subject to your curriculum.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Subject Name</Label>
                  <Input
                    placeholder="e.g. Advanced Calculus"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    placeholder="Brief description"
                    value={newCourseDescription}
                    onChange={(e) => setNewCourseDescription(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreatingCourse(false)}>Cancel</Button>
                <Button onClick={handleCreateCourse} disabled={isSubmitting || !newCourseName.trim()}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Subject"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
      >
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Subjects</p>
              <p className="text-2xl font-bold mt-1 text-primary">{courses.length}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-background/50 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Chapters</p>
              <p className="text-2xl font-bold mt-1">{totalChapters}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
              <Library className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your curriculum...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && courses.length === 0 && (
        <Card className="border-dashed bg-transparent">
          <CardContent className="py-16 text-center flex flex-col items-center">
            <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mb-6">
              <GraduationCap className="h-10 w-10 text-muted-foreground/50" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Start your learning journey</h3>
            <p className="text-muted-foreground mb-8 max-w-sm">
              Create your first subject to organize chapters, topics, and track your progress effectively.
            </p>
            <Button onClick={() => setIsCreatingCourse(true)} size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              Create First Subject
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Courses Grid */}
      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence>
          {filteredCourses.map((course) => {
            const subject = course.subjects?.[0]
            const isExpanded = expandedCourses.has(course._id)

            return (
              <motion.div
                key={course._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                layout
              >
                <Card className={`overflow-hidden transition-all duration-300 border-l-4 ${isExpanded ? 'ring-1 ring-primary/20 shadow-lg' : 'hover:shadow-md'}`} style={{ borderLeftColor: isExpanded ? 'hsl(var(--primary))' : 'transparent' }}>
                  <div className="p-0">
                    <div
                      className="flex items-center justify-between p-5 cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => toggleCourse(course._id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${course.color || "from-gray-500/20 to-gray-600/20"} flex items-center justify-center`}>
                          <BookOpen className="h-6 w-6 text-foreground/80" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{course.title}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                            <Badge variant="secondary" className="text-xs font-normal">
                              {subject?.chapters?.length || 0} chapters
                            </Badge>
                            {course.description && (
                              <>
                                <span>•</span>
                                <span className="truncate max-w-[300px]">{course.description}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-background/80">
                              <MoreVertical className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDeleteCourse(course._id)}>
                              <Trash2 className="h-4 w-4 mr-2" /> Delete Subject
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-transform duration-300 ${isExpanded ? 'rotate-90 bg-primary/10' : ''}`}>
                          <ChevronRight className={`h-5 w-5 ${isExpanded ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-border/50 bg-muted/10"
                        >
                          <div className="p-4 pl-[72px] space-y-3">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Chapters</h4>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs hover:text-primary hover:bg-primary/10"
                                onClick={() => setCreatingChapterFor({
                                  courseId: course._id,
                                  subjectId: subject?._id || ""
                                })}
                              >
                                <Plus className="h-3 w-3 mr-1" /> Add Chapter
                              </Button>
                            </div>

                            {creatingChapterFor?.courseId === course._id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex items-center gap-2 mb-3 bg-background p-2 rounded-lg border shadow-sm max-w-md"
                              >
                                <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center">
                                  <Folder className="h-4 w-4 text-primary" />
                                </div>
                                <Input
                                  placeholder="Chapter Name"
                                  value={newChapterName}
                                  onChange={(e) => setNewChapterName(e.target.value)}
                                  className="h-8 text-sm"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleCreateChapter()
                                    if (e.key === "Escape") setCreatingChapterFor(null)
                                  }}
                                />
                                <Button size="sm" className="h-8" onClick={handleCreateChapter} disabled={isSubmitting}>Add</Button>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground" onClick={() => setCreatingChapterFor(null)}>✕</Button>
                              </motion.div>
                            )}

                            {subject?.chapters?.length === 0 && !creatingChapterFor && (
                              <p className="text-sm text-muted-foreground italic py-2">No chapters yet. Add one to get started.</p>
                            )}

                            {subject?.chapters?.map((chapter) => {
                              const isChapterExpanded = expandedChapters.has(chapter._id)
                              return (
                                <div key={chapter._id} className="rounded-xl border bg-card/80 overflow-hidden">
                                  <div
                                    className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => toggleChapter(chapter._id)}
                                  >
                                    <div className="flex items-center gap-3">
                                      {isChapterExpanded ? (
                                        <Folder className="h-4 w-4 text-primary fill-primary/20" />
                                      ) : (
                                        <Folder className="h-4 w-4 text-muted-foreground" />
                                      )}
                                      <span className="font-medium text-sm">{chapter.title}</span>
                                      <Badge variant="secondary" className="text-[10px] h-5 font-normal text-muted-foreground">
                                        {chapter.topics?.length || 0} topics
                                      </Badge>
                                    </div>
                                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isChapterExpanded ? 'rotate-180' : ''}`} />
                                  </div>

                                  <AnimatePresence>
                                    {isChapterExpanded && (
                                      <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: "auto" }}
                                        exit={{ height: 0 }}
                                        className="bg-muted/30 border-t"
                                      >
                                        <div className="p-2 space-y-1">
                                          {chapter.topics?.map((topic) => (
                                            <div key={topic._id} className="flex items-center gap-3 py-2 px-8 hover:bg-white/50 dark:hover:bg-black/20 rounded-lg group transition-colors cursor-default">
                                              <div className="h-1.5 w-1.5 rounded-full bg-primary/40 group-hover:bg-primary transition-colors" />
                                              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{topic.title}</span>
                                            </div>
                                          ))}

                                          {/* Add Topic Input */}
                                          {creatingTopicFor?.chapterId === chapter._id ? (
                                            <div className="flex items-center gap-2 pl-8 py-1">
                                              <Input
                                                placeholder="Topic Name"
                                                value={newTopicName}
                                                onChange={(e) => setNewTopicName(e.target.value)}
                                                className="h-8 text-sm"
                                                autoFocus
                                                onKeyDown={(e) => {
                                                  if (e.key === "Enter") handleCreateTopic()
                                                  if (e.key === "Escape") setCreatingTopicFor(null)
                                                }}
                                              />
                                              <Button size="sm" className="h-8" onClick={handleCreateTopic} disabled={isSubmitting}>Add</Button>
                                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setCreatingTopicFor(null)}>✕</Button>
                                            </div>
                                          ) : (
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="ml-8 h-8 text-xs text-muted-foreground hover:text-primary justify-start"
                                              onClick={() => setCreatingTopicFor({
                                                courseId: course._id,
                                                subjectId: subject?._id || "",
                                                chapterId: chapter._id
                                              })}
                                            >
                                              <Plus className="h-3 w-3 mr-1" /> Add Topic
                                            </Button>
                                          )}
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              )
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
