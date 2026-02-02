"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Send, Bot, User, Sparkles, BookOpen, Calculator,
  FlaskConical, History, Paperclip, X,
  GraduationCap, Brain, FileText, Code, Zap, MessageSquare, Atom
} from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  images?: { mimeType: string, data: string }[]
  context?: string
}

// Enhanced suggestions with more categories and better prompts
const suggestionCategories = [
  {
    name: "Mathematics",
    icon: Calculator,
    color: "from-blue-500 to-cyan-500",
    prompts: [
      "Explain derivatives step by step",
      "Help me solve quadratic equations",
      "What is integration?",
      "Explain matrices and determinants"
    ]
  },
  {
    name: "Science",
    icon: FlaskConical,
    color: "from-green-500 to-emerald-500",
    prompts: [
      "What is photosynthesis?",
      "Explain Newton's laws of motion",
      "How does DNA replication work?",
      "Explain the periodic table"
    ]
  },
  {
    name: "History",
    icon: History,
    color: "from-amber-500 to-orange-500",
    prompts: [
      "Causes of World War I",
      "Explain the French Revolution",
      "Timeline of Ancient Rome",
      "Indian Independence Movement"
    ]
  },
  {
    name: "Literature",
    icon: BookOpen,
    color: "from-purple-500 to-pink-500",
    prompts: [
      "Summarize Romeo and Juliet",
      "Themes in Pride and Prejudice",
      "Analyze The Great Gatsby",
      "Explain Shakespeare's sonnets"
    ]
  },
  {
    name: "Programming",
    icon: Code,
    color: "from-rose-500 to-red-500",
    prompts: [
      "Explain JavaScript closures",
      "What are data structures?",
      "How does recursion work?",
      "Explain OOP concepts"
    ]
  },
  {
    name: "Physics",
    icon: Atom,
    color: "from-indigo-500 to-blue-500",
    prompts: [
      "Explain quantum mechanics basics",
      "What is relativity?",
      "How do black holes form?",
      "Explain electromagnetic waves"
    ]
  }
]

// Quick action buttons
const quickActions = [
  { icon: Brain, label: "Explain concept", action: "Explain the concept of " },
  { icon: FileText, label: "Summarize", action: "Summarize the following: " },
  { icon: GraduationCap, label: "Quiz me", action: "Quiz me on " },
  { icon: Zap, label: "Quick tips", action: "Give me quick tips for studying " }
]

export default function AIChatPage() {
  // Initialize with mock data for demo
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'user',
      content: 'Can you explain the difference between BFS and DFS?',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: '2',
      role: 'assistant',
      content: `Great question! Here's a comparison of **BFS (Breadth-First Search)** and **DFS (Depth-First Search)**:

## BFS (Breadth-First Search)
- **Strategy**: Explores all neighbors at the current depth before moving to the next level
- **Data Structure**: Uses a **Queue** (FIFO)
- **Memory**: O(V) - can be high for wide graphs
- **Best for**: Finding shortest path in unweighted graphs

## DFS (Depth-First Search)  
- **Strategy**: Explores as far as possible along each branch before backtracking
- **Data Structure**: Uses a **Stack** (or recursion)
- **Memory**: O(h) where h is height - more memory efficient
- **Best for**: Topological sorting, detecting cycles, maze solving

**Key Difference**: BFS finds the shortest path, DFS uses less memory but may not find the optimal path.`,
      timestamp: new Date(Date.now() - 28 * 60 * 1000),
    },
    {
      id: '3',
      role: 'user',
      content: 'What is the time complexity for both?',
      timestamp: new Date(Date.now() - 25 * 60 * 1000),
    },
    {
      id: '4',
      role: 'assistant',
      content: `Both BFS and DFS have the same time complexity:

## Time Complexity: **O(V + E)**
Where:
- **V** = Number of vertices (nodes)
- **E** = Number of edges

This is because both algorithms:
1. Visit each vertex exactly once → O(V)
2. Explore each edge exactly once → O(E)

## Space Complexity Difference:
- **BFS**: O(V) - Queue can hold all vertices at widest level
- **DFS**: O(V) worst case, but typically O(h) where h is the height of the graph

For a **tree** specifically, h = log(V) for balanced trees, making DFS more space-efficient! 🌳`,
      timestamp: new Date(Date.now() - 23 * 60 * 1000),
    },
  ])
  const [input, setInput] = useState("")
  const [context, setContext] = useState("")
  const [showContext, setShowContext] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [attachedImages, setAttachedImages] = useState<{ mimeType: string, data: string }[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const reader = new FileReader()

      reader.onloadend = () => {
        const base64String = reader.result as string
        setAttachedImages(prev => [...prev, {
          mimeType: file.type,
          data: base64String
        }])
      }
      reader.readAsDataURL(file)
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeImage = (index: number) => {
    setAttachedImages(prev => prev.filter((_, i) => i !== index))
  }

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() && attachedImages.length === 0) return

    // Build the message with context
    let fullMessage = input.trim()
    if (context.trim()) {
      fullMessage = `Context: ${context.trim()}\n\nQuestion: ${input.trim()}`
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      context: context.trim() || undefined,
      images: attachedImages,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setContext("")
    setShowContext(false)
    setAttachedImages([])
    setIsTyping(true)

    // Prepare images for backend
    const imagesForBackend = userMessage.images?.map(img => ({
      mimeType: img.mimeType,
      data: img.data.split(',')[1]
    }))

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      const response = await fetch(`${apiUrl}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gradia_token')}`
        },
        body: JSON.stringify({
          message: fullMessage,
          images: imagesForBackend
        })
      })

      const data = await response.json()

      if (data.success) {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.data.message,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, aiResponse])
      } else {
        // Show error message from backend
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `❌ Error: ${data.error || 'Failed to get response. Please check if the backend server is running and connected to the database.'}`,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Chat error', error)
      // Show connection error to user
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `❌ Connection Error: Could not reach the server. Please make sure the backend is running at http://localhost:5000`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSuggestionClick = (prompt: string) => {
    setInput(prompt)
    inputRef.current?.focus()
  }

  const handleQuickAction = (action: string) => {
    setInput(action)
    inputRef.current?.focus()
  }

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto pb-4 min-h-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20">
            <Bot className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">AI Study Assistant</h1>
            <p className="text-sm text-muted-foreground">Your personal tutor powered by Gemini AI</p>
          </div>
        </div>
      </motion.div>

      {/* Chat Area */}
      <Card className="flex-1 border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden flex flex-col">
        <ScrollArea ref={scrollRef} className="flex-1 p-6">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center text-center py-6 min-h-full"
            >
              {/* Hero Section */}
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 border border-primary/20">
                <Sparkles className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">How can I help you learn today?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg">
                I can explain concepts, solve problems, create study plans, quiz you, and help with any academic topic.
              </p>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                {quickActions.map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    size="sm"
                    className="gap-2 bg-muted/30 hover:bg-muted border-border/50"
                    onClick={() => handleQuickAction(action.action)}
                  >
                    <action.icon className="h-4 w-4" />
                    {action.label}
                  </Button>
                ))}
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-2 justify-center mb-6">
                {suggestionCategories.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedCategory === cat.name
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                      : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <cat.icon className="h-4 w-4" />
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Suggestion Cards */}
              <AnimatePresence mode="wait">
                {selectedCategory ? (
                  <motion.div
                    key={selectedCategory}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg"
                  >
                    {suggestionCategories
                      .find(c => c.name === selectedCategory)
                      ?.prompts.map((prompt, index) => (
                        <motion.button
                          key={prompt}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleSuggestionClick(prompt)}
                          className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-all text-left group border border-transparent hover:border-border/50"
                        >
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                            <MessageSquare className="h-5 w-5 text-primary" />
                          </div>
                          <span className="text-sm font-medium">{prompt}</span>
                        </motion.button>
                      ))}
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg"
                  >
                    {suggestionCategories.slice(0, 4).map((cat) => (
                      <button
                        key={cat.name}
                        onClick={() => handleSuggestionClick(cat.prompts[0])}
                        className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-all text-left group border border-transparent hover:border-border/50"
                      >
                        <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center shrink-0 opacity-80`}>
                          <cat.icon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{cat.prompts[0]}</p>
                          <p className="text-xs text-muted-foreground">{cat.name}</p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex gap-4 ${message.role === "user" ? "justify-end" : ""}`}
                  >
                    {message.role === "assistant" && (
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary border border-primary/20">
                          <Bot className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                        }`}
                    >
                      {/* Show context if present */}
                      {message.context && (
                        <div className="text-xs opacity-70 mb-2 pb-2 border-b border-current/20">
                          <span className="font-medium">Context:</span> {message.context.substring(0, 100)}...
                        </div>
                      )}
                      <div className="text-sm whitespace-pre-wrap leading-relaxed">
                        {message.content}
                      </div>
                      {message.images && message.images.length > 0 && (
                        <div className="mt-3 flex gap-2 flex-wrap">
                          {message.images.map((img, idx) => (
                            <div key={idx} className="relative h-20 w-20 rounded-lg overflow-hidden border border-border">
                              <img src={img.data} alt="Attachment" className="h-full w-full object-cover" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {message.role === "user" && (
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-accent/10 text-accent">
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4"
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                        className="h-2 w-2 rounded-full bg-muted-foreground"
                      />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                        className="h-2 w-2 rounded-full bg-muted-foreground"
                      />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                        className="h-2 w-2 rounded-full bg-muted-foreground"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </ScrollArea>

        <CardContent className="p-4 border-t border-border space-y-3">
          {/* Context Input Area */}
          <AnimatePresence>
            {showContext && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Add Context (optional)
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowContext(false)}
                    className="h-6 px-2"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Paste your notes, text, or any context here to help me give better answers..."
                  className="min-h-[80px] resize-none bg-muted/50 border-border/50"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Image Previews */}
          {attachedImages.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {attachedImages.map((img, idx) => (
                <div key={idx} className="relative h-16 w-16 shrink-0 rounded-lg overflow-hidden border border-border group">
                  <img src={img.data} alt="Preview" className="h-full w-full object-cover" />
                  <button
                    onClick={() => removeImage(idx)}
                    className="absolute top-0 right-0 bg-destructive/80 text-destructive-foreground p-0.5 rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Main Input Area */}
          <form onSubmit={handleSubmit} className="flex gap-3 items-end">
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {/* Context Toggle Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={`h-8 w-8 ${showContext ? "text-primary" : "text-muted-foreground hover:text-primary"}`}
                  onClick={() => setShowContext(!showContext)}
                  title="Add context"
                >
                  <FileText className="h-4 w-4" />
                </Button>
              </div>
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your studies..."
                className="h-12 pl-12 pr-12 bg-muted/50 border-0 focus-visible:ring-primary"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileSelect}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach image"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Button type="submit" size="icon" className="h-12 w-12 shrink-0" disabled={(!input.trim() && attachedImages.length === 0) || isTyping}>
              <Send className="h-5 w-5" />
            </Button>
          </form>

          {/* Context Hint */}
          {!showContext && context === "" && (
            <p className="text-xs text-muted-foreground text-center">
              💡 Tip: Click <FileText className="h-3 w-3 inline" /> to add context (notes, text) for better answers
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
