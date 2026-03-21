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
  Layers,
  Plus,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
  X,
  Shuffle,
  BookOpen,
  Loader2,
  RefreshCw,
  Brain,
  Zap,
  GraduationCap
} from "lucide-react"
import api from "@/lib/api-client"

interface Flashcard {
  _id: string
  front: string
  back: string
  difficulty?: string
  topic?: string
  nextReviewDate?: string
  repetitions?: number
}

interface FlashcardSet {
  _id: string
  topic: string
  cards: Flashcard[]
  createdAt: string
}

export default function FlashcardsPage() {
  // Initialize with mock demo data
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSet[]>([
    {
      _id: 'deck-1',
      topic: 'Data Structures',
      cards: [
        { _id: 'fc-1', front: 'What is a Stack?', back: 'A linear data structure that follows LIFO (Last In, First Out) principle. Elements are added and removed from the same end called the "top".', difficulty: 'easy' },
        { _id: 'fc-2', front: 'What is the time complexity of Binary Search?', back: 'O(log n) - Binary search divides the search space in half with each comparison, making it logarithmic.', difficulty: 'medium' },
        { _id: 'fc-3', front: 'Explain Big O Notation', back: 'Big O notation describes the upper bound of algorithm complexity. It represents the worst-case scenario of how runtime or space grows as input size increases.', difficulty: 'medium' },
        { _id: 'fc-4', front: 'What is a Hash Table?', back: 'A data structure that maps keys to values using a hash function. Provides O(1) average time complexity for insert, delete, and search operations.', difficulty: 'medium' },
        { _id: 'fc-5', front: 'Difference between Array and Linked List?', back: 'Arrays have fixed size with O(1) access but O(n) insertion. Linked Lists have dynamic size with O(n) access but O(1) insertion at head.', difficulty: 'easy' },
      ],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      _id: 'deck-2',
      topic: 'Operating Systems',
      cards: [
        { _id: 'fc-6', front: 'What is a Process?', back: 'A program in execution. It includes the program code, current activity (PC, registers), stack, data section, and heap.', difficulty: 'easy' },
        { _id: 'fc-7', front: 'What is Deadlock?', back: 'A situation where two or more processes are waiting for each other to release resources, causing all of them to be blocked indefinitely.', difficulty: 'medium' },
        { _id: 'fc-8', front: 'Explain Virtual Memory', back: 'A memory management technique that uses both hardware and software to allow a computer to use more memory than physically available by using disk space.', difficulty: 'hard' },
      ],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      _id: 'deck-3',
      topic: 'Database Management',
      cards: [
        { _id: 'fc-9', front: 'What is Normalization?', back: 'The process of organizing data to reduce redundancy and improve data integrity. Common forms: 1NF, 2NF, 3NF, BCNF.', difficulty: 'medium' },
        { _id: 'fc-10', front: 'What is ACID in databases?', back: 'Atomicity (all or nothing), Consistency (valid state), Isolation (concurrent transactions), Durability (permanent changes).', difficulty: 'medium' },
      ],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ])
  const [selectedSet, setSelectedSet] = useState<FlashcardSet | null>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTopic, setNewTopic] = useState("")
  const [numCards, setNumCards] = useState("5")
  const [difficulty, setDifficulty] = useState("medium")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [reviewedCards, setReviewedCards] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadFlashcards()
  }, [])

  const loadFlashcards = async () => {
    setIsLoading(true)
    try {
      const data: any = await api.flashcards.getAll()
      // Group flashcards by topic
      const cards = Array.isArray(data) ? data : (data?.data?.flashcards || data?.flashcards || [])
      const grouped = cards.reduce((acc: any, card: Flashcard) => {
        const topic = card.topic || "General"
        if (!acc[topic]) {
          acc[topic] = {
            _id: topic,
            topic,
            cards: [],
            createdAt: new Date().toISOString()
          }
        }
        acc[topic].cards.push(card)
        return acc
      }, {})
      setFlashcardSets(Object.values(grouped))
    } catch (error) {
      console.error("Failed to load flashcards:", error)
      setFlashcardSets([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateCards = async () => {
    if (!newTopic.trim()) return
    setIsGenerating(true)
    try {
      const result: any = await api.flashcards.generate({
        topic: newTopic.trim(),
        numberOfCards: parseInt(numCards),
        difficulty
      })
      const newCards = Array.isArray(result) ? result : (result?.data?.flashcards || result?.flashcards || [])
      if (newCards.length > 0) {
        const newSet: FlashcardSet = {
          _id: Date.now().toString(),
          topic: newTopic.trim(),
          cards: newCards,
          createdAt: new Date().toISOString()
        }
        setFlashcardSets(prev => [newSet, ...prev])
        setSelectedSet(newSet)
      }
      setShowCreateModal(false)
      setNewTopic("")
    } catch (error) {
      console.error("Failed to generate flashcards:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleNextCard = () => {
    if (selectedSet && currentCardIndex < selectedSet.cards.length - 1) {
      setTimeout(() => {
        setCurrentCardIndex((prev) => prev + 1)
        setIsFlipped(false)
      }, 150)
    }
  }

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1)
      setIsFlipped(false)
    }
  }

  const handleShuffle = () => {
    if (selectedSet) {
      const shuffled = [...selectedSet.cards].sort(() => Math.random() - 0.5)
      setSelectedSet({ ...selectedSet, cards: shuffled })
      setCurrentCardIndex(0)
      setIsFlipped(false)
    }
  }

  const handleReview = async (quality: number) => {
    if (!selectedSet) return
    const currentCard = selectedSet.cards[currentCardIndex]

    try {
      await api.flashcards.review(currentCard._id, quality)
      setReviewedCards(prev => new Set([...prev, currentCard._id]))

      // Auto advance
      if (currentCardIndex < selectedSet.cards.length - 1) {
        handleNextCard()
      }
    } catch (error) {
      console.error("Failed to submit review:", error)
    }
  }

  const progressPercentage = selectedSet
    ? ((currentCardIndex + 1) / selectedSet.cards.length) * 100
    : 0

  const reviewedCount = selectedSet
    ? selectedSet.cards.filter(c => reviewedCards.has(c._id)).length
    : 0

  // Calculate total stats
  const totalCards = flashcardSets.reduce((acc, set) => acc + set.cards.length, 0)
  const totalDecks = flashcardSets.length

  // Study Mode View
  if (selectedSet) {
    const currentCard = selectedSet.cards[currentCardIndex]
    const isReviewed = reviewedCards.has(currentCard._id)

    return (
      <div className="max-w-4xl mx-auto pb-8">
        {/* Navigation & Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => {
                setSelectedSet(null)
                setCurrentCardIndex(0)
                setIsFlipped(false)
                setReviewedCards(new Set())
              }}
              className="group pl-0 hover:pl-2 transition-all"
            >
              <ChevronLeft className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform" />
              Back to Decks
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary border-primary/20">
                <Check className="h-3 w-3" />
                {reviewedCount} reviewed
              </Badge>
              <Button variant="outline" size="icon" onClick={handleShuffle} title="Shuffle Deck">
                <Shuffle className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
              {selectedSet.topic}
            </h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Layers className="h-4 w-4" />
                {selectedSet.cards.length} cards
              </span>
              <span className="flex items-center gap-1.5">
                <Brain className="h-4 w-4" />
                AI Generated
              </span>
            </div>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground font-medium">
              Card {currentCardIndex + 1} of {selectedSet.cards.length}
            </span>
            <span className="font-bold text-primary">{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} className="h-2 bg-muted/50" />
        </div>

        {/* Flashcard Area */}
        <div className="perspective-1000 mb-10 h-96 w-full max-w-2xl mx-auto">
          <motion.div
            className="relative w-full h-full cursor-pointer preserve-3d"
            onClick={() => setIsFlipped(!isFlipped)}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Front of Card */}
            <Card className="absolute inset-0 border-primary/10 bg-gradient-to-br from-card to-card/50 backdrop-blur-xl shadow-xl backface-hidden flex flex-col items-center justify-center p-8 text-center border-2 hover:border-primary/20 transition-colors">
              <Badge variant="outline" className="mb-6 px-4 py-1">Question</Badge>
              <h3 className="text-2xl font-medium leading-relaxed max-w-lg">
                {currentCard.front}
              </h3>
              <p className="text-sm text-muted-foreground mt-8 animate-pulse align-bottom absolute bottom-8">
                Click to flip
              </p>
            </Card>

            {/* Back of Card */}
            <Card
              className="absolute inset-0 border-primary/10 bg-gradient-to-br from-primary/5 to-card backdrop-blur-xl shadow-xl backface-hidden flex flex-col items-center justify-center p-8 text-center border-2"
              style={{ transform: "rotateY(180deg)" }}
            >
              <Badge className="mb-6 px-4 py-1 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">Answer</Badge>
              <p className="text-xl leading-relaxed max-w-lg text-foreground/90">
                {currentCard.back}
              </p>
              <div className="absolute bottom-8 text-sm text-muted-foreground flex gap-2 items-center">
                <Sparkles className="h-3 w-3" />
                How well did you know this?
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 max-w-xl mx-auto">
          {!isFlipped ? (
            <div className="flex gap-4">
              <Button variant="secondary" size="lg" onClick={handlePrevCard} disabled={currentCardIndex === 0} className="w-32">
                <ChevronLeft className="h-4 w-4 mr-2" /> Previous
              </Button>
              <Button size="lg" onClick={() => setIsFlipped(true)} className="w-32">
                Show Answer
              </Button>
              <Button variant="secondary" size="lg" onClick={handleNextCard} disabled={currentCardIndex === selectedSet.cards.length - 1} className="w-32">
                Next <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 w-full">
              <Button
                variant="outline"
                className="h-14 flex flex-col gap-1 border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                onClick={() => handleReview(1)}
              >
                <X className="h-5 w-5" />
                <span className="text-xs font-semibold">Hard</span>
              </Button>
              <Button
                variant="outline"
                className="h-14 flex flex-col gap-1 border-yellow-500/20 hover:bg-yellow-500/10 hover:text-yellow-600"
                onClick={() => handleReview(3)}
              >
                <RefreshCw className="h-5 w-5" />
                <span className="text-xs font-semibold">Good</span>
              </Button>
              <Button
                variant="outline"
                className="h-14 flex flex-col gap-1 border-green-500/20 hover:bg-green-500/10 hover:text-green-600"
                onClick={() => handleReview(5)}
              >
                <Check className="h-5 w-5" />
                <span className="text-xs font-semibold">Easy</span>
              </Button>
            </div>
          )}
        </div>

        {/* Completion Message */}
        {currentCardIndex === selectedSet.cards.length - 1 && isFlipped && isReviewed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 mx-auto max-w-md p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/10 text-center"
          >
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Deck Completed! 🎉</h3>
            <p className="text-muted-foreground mb-4">
              You've reviewed all cards in this deck. Great job keeping up with your studies!
            </p>
            <Button
              className="w-full"
              onClick={() => {
                setCurrentCardIndex(0)
                setIsFlipped(false)
                setReviewedCards(new Set())
              }}
            >
              Study Again
            </Button>
          </motion.div>
        )}
      </div>
    )
  }

  // Deck List View
  return (
    <div className="max-w-6xl mx-auto pb-8">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="md:col-span-2 bg-gradient-to-br from-primary/10 via-card to-card border-primary/10">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">Smart Flashcards</h1>
              <p className="text-muted-foreground">Master any topic with AI-generated spaced repetition cards.</p>
            </div>
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Layers className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-6 flex flex-col justify-center h-full">
            <div className="text-sm text-muted-foreground mb-1">Total Decks</div>
            <div className="text-3xl font-bold flex items-end gap-2">
              {totalDecks}
              <span className="text-sm font-normal text-muted-foreground mb-1">decks created</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Your Decks
        </h2>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2 shadow-lg shadow-primary/20">
          <Sparkles className="h-4 w-4" />
          Generate New Deck
        </Button>
      </div>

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
              <Card className="w-[450px] border-border/50 bg-card shadow-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    Generate Flashcards
                  </CardTitle>
                  <CardDescription className="ml-14">
                    Enter a topic and let AI create a personalized study deck
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Topic or Concept</Label>
                    <Input
                      placeholder="e.g., Photosynthesis, World War II, Calculus..."
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                      className="h-12 bg-muted/50 border-input/50"
                      autoFocus
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Number of Cards</Label>
                      <Select value={numCards} onValueChange={setNumCards}>
                        <SelectTrigger className="h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5 cards</SelectItem>
                          <SelectItem value="10">10 cards</SelectItem>
                          <SelectItem value="15">15 cards</SelectItem>
                          <SelectItem value="20">20 cards (Pro)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger className="h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Beginner</SelectItem>
                          <SelectItem value="medium">Intermediate</SelectItem>
                          <SelectItem value="hard">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1 h-11"
                      onClick={() => setShowCreateModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1 gap-2 h-11"
                      onClick={handleGenerateCards}
                      disabled={!newTopic.trim() || isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Creating Deck...
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4" />
                          Generate Deck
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
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse">Loading your decks...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && flashcardSets.length === 0 && (
        <div className="text-center py-20 px-4">
          <div className="h-20 w-20 rounded-3xl bg-muted mx-auto flex items-center justify-center mb-6">
            <Layers className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">No flashcards yet</h3>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Start your learning journey by generating your first AI flashcard deck. It takes just a few seconds!
          </p>
          <Button size="lg" onClick={() => setShowCreateModal(true)} className="gap-2">
            <Sparkles className="h-5 w-5" />
            Generate First Deck
          </Button>
        </div>
      )}

      {/* Decks Grid */}
      {!isLoading && flashcardSets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flashcardSets.map((set, index) => (
            <motion.div
              key={set._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className="group border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden relative"
                onClick={() => setSelectedSet(set)}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="bg-background/50">
                      {set.cards.length} cards
                    </Badge>
                  </div>

                  <h3 className="text-lg font-bold mb-2 line-clamp-1 group-hover:text-primary transition-colors">{set.topic}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Brain className="h-3 w-3" /> AI Generated
                    </span>
                    <span>•</span>
                    <span>{new Date(set.createdAt).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {/* Add New Deck Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: flashcardSets.length * 0.1 }}
          >
            <button
              className="w-full h-full min-h-[160px] rounded-xl border-2 border-dashed border-border/50 hover:border-primary/50 hover:bg-muted/30 transition-all flex flex-col items-center justify-center p-6 text-center group"
              onClick={() => setShowCreateModal(true)}
            >
              <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-primary/10 flex items-center justify-center mb-3 transition-colors">
                <Plus className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="font-semibold group-hover:text-primary transition-colors">Create New Deck</p>
              <p className="text-xs text-muted-foreground mt-1">Generate from any topic</p>
            </button>
          </motion.div>
        </div>
      )}
    </div>
  )
}
