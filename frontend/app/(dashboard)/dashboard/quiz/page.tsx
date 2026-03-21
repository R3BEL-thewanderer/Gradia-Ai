"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Target,
  Sparkles,
  ChevronRight,
  Check,
  X,
  Trophy,
  RotateCcw,
  Clock,
  Zap,
  Loader2,
  Plus,
} from "lucide-react"
import api from "@/lib/api-client"

interface Question {
  _id?: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

interface Quiz {
  _id: string
  topic: string
  difficulty: "easy" | "medium" | "hard"
  questions: Question[]
  createdAt: string
}

export default function QuizPage() {
  // Initialize with demo quizzes
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      _id: 'quiz-1',
      topic: 'Data Structures Fundamentals',
      difficulty: 'medium',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        {
          _id: 'q1',
          question: 'What is the time complexity of accessing an element in an array by index?',
          options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'],
          correctAnswer: 0,
          explanation: 'Arrays provide direct access to elements using index, making it O(1) constant time.'
        },
        {
          _id: 'q2',
          question: 'Which data structure follows LIFO (Last In First Out)?',
          options: ['Queue', 'Stack', 'Linked List', 'Tree'],
          correctAnswer: 1,
          explanation: 'Stack follows LIFO - the last element added is the first to be removed.'
        },
        {
          _id: 'q3',
          question: 'What is the best case time complexity of Quick Sort?',
          options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
          correctAnswer: 1,
          explanation: 'Quick Sort has O(n log n) best and average case complexity.'
        },
        {
          _id: 'q4',
          question: 'Which traversal visits the root node first in a binary tree?',
          options: ['In-order', 'Pre-order', 'Post-order', 'Level-order'],
          correctAnswer: 1,
          explanation: 'Pre-order traversal visits Root → Left → Right.'
        },
        {
          _id: 'q5',
          question: 'What is a Hash Table used for?',
          options: ['Sorting data', 'Key-value storage', 'Graph traversal', 'Tree balancing'],
          correctAnswer: 1,
          explanation: 'Hash Tables provide efficient key-value storage with O(1) average lookup.'
        },
      ],
    },
    {
      _id: 'quiz-2',
      topic: 'SQL & Database Concepts',
      difficulty: 'easy',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        {
          _id: 'q6',
          question: 'Which SQL keyword is used to retrieve data from a table?',
          options: ['GET', 'FETCH', 'SELECT', 'RETRIEVE'],
          correctAnswer: 2,
          explanation: 'SELECT is the SQL command used to retrieve data from database tables.'
        },
        {
          _id: 'q7',
          question: 'What does ACID stand for in database transactions?',
          options: ['Automatic, Consistent, Independent, Durable', 'Atomicity, Consistency, Isolation, Durability', 'Asynchronous, Concurrent, Indexed, Distributed', 'None of the above'],
          correctAnswer: 1,
          explanation: 'ACID: Atomicity, Consistency, Isolation, and Durability are key transaction properties.'
        },
        {
          _id: 'q8',
          question: 'Which JOIN returns only matching rows from both tables?',
          options: ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL OUTER JOIN'],
          correctAnswer: 2,
          explanation: 'INNER JOIN returns only rows that have matching values in both tables.'
        },
      ],
    },
    {
      _id: 'quiz-3',
      topic: 'Operating Systems',
      difficulty: 'hard',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        {
          _id: 'q9',
          question: 'What are the four conditions required for a deadlock?',
          options: ['Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait', 'Shared Resources, Priority, Timeout, Starvation', 'Lock, Unlock, Wait, Signal', 'None of these'],
          correctAnswer: 0,
          explanation: 'Deadlock requires: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.'
        },
        {
          _id: 'q10',
          question: 'Which page replacement algorithm is optimal?',
          options: ['FIFO', 'LRU', 'Optimal (OPT)', 'Clock'],
          correctAnswer: 2,
          explanation: 'Optimal (OPT) algorithm replaces the page that will not be used for the longest time.'
        },
      ],
    },
  ])
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTopic, setNewTopic] = useState("")
  const [numQuestions, setNumQuestions] = useState("5")
  const [difficulty, setDifficulty] = useState("medium")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadQuizzes()
  }, [])

  const loadQuizzes = async () => {
    setIsLoading(true)
    try {
      const data: any = await api.quiz.getAll()
      const quizList = Array.isArray(data) ? data : (data?.data?.quizzes || data?.quizzes || [])
      setQuizzes(quizList)
    } catch (error) {
      console.error("Failed to load quizzes:", error)
      setQuizzes([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateQuiz = async () => {
    if (!newTopic.trim()) return
    setIsGenerating(true)
    try {
      const result: any = await api.quiz.generate({
        topicTitle: newTopic.trim(),
        numberOfQuestions: parseInt(numQuestions),
        difficulty
      })
      console.log("Quiz generate result:", result)
      const newQuiz = result?.quiz || result?.data?.quiz || result
      if (newQuiz && newQuiz.questions) {
        setQuizzes(prev => [newQuiz, ...prev])
        setSelectedQuiz(newQuiz)
        setAnswers([])
        setScore(0)
        setCurrentQuestionIndex(0)
        setSelectedAnswer(null)
        setShowResult(false)
        setQuizCompleted(false)
      } else {
        console.error("Invalid quiz response:", result)
        alert("Quiz generated but response format was unexpected. Check console.")
      }
      setShowCreateModal(false)
      setNewTopic("")
    } catch (error: any) {
      console.error("Failed to generate quiz:", error)
      alert(error?.message || "Failed to generate quiz. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAnswerSelect = (answerIndex: number) => {
    if (showResult) return
    setSelectedAnswer(answerIndex)
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null || !selectedQuiz) return

    const isCorrect = selectedAnswer === selectedQuiz.questions[currentQuestionIndex].correctAnswer
    if (isCorrect) {
      setScore((prev) => prev + 1)
    }

    setAnswers((prev) => [...prev, selectedAnswer])
    setShowResult(true)
  }

  const handleNextQuestion = () => {
    if (!selectedQuiz) return

    if (currentQuestionIndex < selectedQuiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      setQuizCompleted(true)
    }
  }

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore(0)
    setAnswers([])
    setQuizCompleted(false)
  }

  const handleBackToQuizzes = () => {
    setSelectedQuiz(null)
    handleRestartQuiz()
  }

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "easy": return "bg-green-500/10 text-green-500"
      case "medium": return "bg-chart-2/10 text-chart-2"
      case "hard": return "bg-destructive/10 text-destructive"
      default: return "bg-muted text-muted-foreground"
    }
  }

  const getDifficultyLabel = (diff: string) => {
    if (!diff) return 'Medium'
    return diff.charAt(0).toUpperCase() + diff.slice(1)
  }

  // Quiz Taking View
  if (selectedQuiz) {
    // Guard against missing questions array
    if (!selectedQuiz.questions || selectedQuiz.questions.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-96">
          <p className="text-muted-foreground">This quiz has no questions.</p>
          <Button onClick={() => setSelectedQuiz(null)} className="mt-4">
            Back to Quizzes
          </Button>
        </div>
      )
    }

    const currentQuestion = selectedQuiz.questions[currentQuestionIndex]
    const progressPercentage = ((currentQuestionIndex + 1) / selectedQuiz.questions.length) * 100

    // Results Screen
    if (quizCompleted) {
      const percentage = Math.round((score / selectedQuiz.questions.length) * 100)
      const isPassing = percentage >= 70

      return (
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
              <div className={`h-2 ${isPassing ? "bg-green-500" : "bg-chart-2"}`} />
              <CardContent className="p-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className={`h-20 w-20 rounded-full mx-auto mb-6 flex items-center justify-center ${isPassing ? "bg-green-500/10" : "bg-chart-2/10"
                    }`}
                >
                  <Trophy className={`h-10 w-10 ${isPassing ? "text-green-500" : "text-chart-2"}`} />
                </motion.div>
                <h2 className="text-2xl font-semibold mb-2">
                  {isPassing ? "Great job!" : "Keep practicing!"}
                </h2>
                <p className="text-muted-foreground mb-6">
                  You scored {score} out of {selectedQuiz.questions.length}
                </p>
                <div className="flex items-center justify-center gap-4 mb-8">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-primary">{percentage}%</p>
                    <p className="text-sm text-muted-foreground">Score</p>
                  </div>
                  <div className="h-12 w-px bg-border" />
                  <div className="text-center">
                    <p className="text-4xl font-bold text-green-500">{score}</p>
                    <p className="text-sm text-muted-foreground">Correct</p>
                  </div>
                  <div className="h-12 w-px bg-border" />
                  <div className="text-center">
                    <p className="text-4xl font-bold text-destructive">{selectedQuiz.questions.length - score}</p>
                    <p className="text-sm text-muted-foreground">Incorrect</p>
                  </div>
                </div>
                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={handleRestartQuiz} className="gap-2 bg-transparent">
                    <RotateCcw className="h-4 w-4" />
                    Retry Quiz
                  </Button>
                  <Button onClick={handleBackToQuizzes}>
                    Back to Quizzes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )
    }

    // Question View
    return (
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Button variant="ghost" onClick={handleBackToQuizzes} className="mb-4 -ml-2">
            <ChevronRight className="h-4 w-4 mr-1 rotate-180" />
            Back to quizzes
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">{selectedQuiz.topic}</h1>
              <p className="text-sm text-muted-foreground">
                {selectedQuiz.questions.length} questions
              </p>
            </div>
            <Badge className={getDifficultyColor(selectedQuiz.difficulty)}>
              {getDifficultyLabel(selectedQuiz.difficulty)}
            </Badge>
          </div>
        </motion.div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">
              Question {currentQuestionIndex + 1} of {selectedQuiz.questions.length}
            </span>
            <span className="font-medium">{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm mb-6">
          <CardContent className="p-6">
            <h2 className="text-xl font-medium mb-6">{currentQuestion.question}</h2>
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === index
                const isCorrect = showResult && index === currentQuestion.correctAnswer
                const isWrong = showResult && isSelected && index !== currentQuestion.correctAnswer

                return (
                  <motion.button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showResult}
                    className={`w-full p-4 rounded-xl text-left transition-all duration-200 flex items-center gap-3 ${isCorrect
                      ? "bg-green-500/20 border-2 border-green-500"
                      : isWrong
                        ? "bg-destructive/20 border-2 border-destructive"
                        : isSelected
                          ? "bg-primary/20 border-2 border-primary"
                          : "bg-muted/50 hover:bg-muted border-2 border-transparent"
                      }`}
                    whileHover={{ scale: showResult ? 1 : 1.01 }}
                    whileTap={{ scale: showResult ? 1 : 0.99 }}
                  >
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-sm font-medium ${isCorrect
                        ? "bg-green-500 text-white"
                        : isWrong
                          ? "bg-destructive text-destructive-foreground"
                          : isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-background"
                        }`}
                    >
                      {isCorrect ? (
                        <Check className="h-4 w-4" />
                      ) : isWrong ? (
                        <X className="h-4 w-4" />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </div>
                    <span className="font-medium">{option}</span>
                  </motion.button>
                )
              })}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {showResult && currentQuestion.explanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 p-4 rounded-xl bg-muted/50 border border-border"
                >
                  <p className="text-sm font-medium mb-1">Explanation:</p>
                  <p className="text-sm text-muted-foreground">{currentQuestion.explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end">
          {!showResult ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null}
              className="gap-2"
            >
              Submit Answer
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleNextQuestion} className="gap-2">
              {currentQuestionIndex < selectedQuiz.questions.length - 1 ? (
                <>
                  Next Question
                  <ChevronRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  See Results
                  <Trophy className="h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    )
  }

  // Quiz List View
  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-chart-3/10 flex items-center justify-center">
              <Target className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Adaptive Quizzes</h1>
              <p className="text-sm text-muted-foreground">Simple quizzes designed for focused learning 🎯</p>
            </div>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Generate Quiz
          </Button>
        </div>
      </motion.div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="w-[400px] border-border/50 bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Generate Quiz
                  </CardTitle>
                  <CardDescription>
                    Enter a topic and let AI create a quiz for you
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Topic</Label>
                    <Input
                      placeholder="e.g., Calculus, World War II..."
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                      className="h-12"
                      autoFocus
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Questions</Label>
                      <Select value={numQuestions} onValueChange={setNumQuestions}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5 questions</SelectItem>
                          <SelectItem value="10">10 questions</SelectItem>
                          <SelectItem value="15">15 questions</SelectItem>
                          <SelectItem value="20">20 questions</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() => setShowCreateModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1 gap-2"
                      onClick={handleGenerateQuiz}
                      disabled={!newTopic.trim() || isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Generate
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && quizzes.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium mb-2">No quizzes yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Generate your first quiz with AI to start testing your knowledge
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Quiz
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quiz Grid */}
      {!isLoading && quizzes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz, index) => (
            <motion.div
              key={quiz._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className="border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer group"
                onClick={() => setSelectedQuiz(quiz)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-chart-3/10 text-chart-3 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="h-6 w-6" />
                    </div>
                    <Badge className={getDifficultyColor(quiz.difficulty)}>
                      {getDifficultyLabel(quiz.difficulty)}
                    </Badge>
                  </div>
                  <h3 className="font-semibold mb-1">{quiz.topic}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {quiz.questions?.length || 0} questions
                  </p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Target className="h-4 w-4" />
                      Take Quiz
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      ~{(quiz.questions?.length || 0) * 2} min
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {/* Add New Quiz Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: quizzes.length * 0.1 }}
          >
            <Card
              className="border-dashed border-2 border-border/50 bg-transparent hover:bg-muted/30 transition-colors cursor-pointer h-full min-h-[200px]"
              onClick={() => setShowCreateModal(true)}
            >
              <CardContent className="h-full flex flex-col items-center justify-center p-6 text-center">
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium">Create New Quiz</p>
                <p className="text-sm text-muted-foreground">Generate with AI</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  )
}
