"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Send, Bot, User, Sparkles, Plus, Paperclip, X,
  Brain, FileText, GraduationCap, Zap, History, Trash2, MessageSquare, PanelLeftClose, PanelLeft
} from "lucide-react"
import api from "@/lib/api-client"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  images?: { mimeType: string, data: string }[]
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  backendConversationId?: string
}

const quickPrompts = [
  { icon: Brain, label: "Explain a concept", prompt: "Explain the concept of " },
  { icon: FileText, label: "Summarize text", prompt: "Summarize the following: " },
  { icon: GraduationCap, label: "Quiz me", prompt: "Quiz me on " },
  { icon: Zap, label: "Study tips", prompt: "Give me study tips for " },
]

const STORAGE_KEY = "gradia_ai_chat_conversations"
const ACTIVE_KEY = "gradia_ai_chat_active"

export default function AIChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [attachedImages, setAttachedImages] = useState<{ mimeType: string, data: string }[]>([])
  const [showPrompts, setShowPrompts] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Get current conversation
  const currentConversation = conversations.find(c => c.id === activeConversationId)
  const messages = currentConversation?.messages || []

  // Load conversations from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    const savedActive = localStorage.getItem(ACTIVE_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      setConversations(parsed)
      if (savedActive && parsed.find((c: Conversation) => c.id === savedActive)) {
        setActiveConversationId(savedActive)
      }
    }
  }, [])

  // Save to localStorage whenever conversations change
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    }
  }, [conversations])

  useEffect(() => {
    if (activeConversationId) {
      localStorage.setItem(ACTIVE_KEY, activeConversationId)
    }
  }, [activeConversationId])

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

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 200) + 'px'
    }
  }, [input])

  const createNewConversation = () => {
    const newConv: Conversation = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      createdAt: new Date()
    }
    setConversations(prev => [newConv, ...prev])
    setActiveConversationId(newConv.id)
  }

  const deleteConversation = (id: string) => {
    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== id)
      if (activeConversationId === id) {
        setActiveConversationId(filtered[0]?.id || null)
      }
      return filtered
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() && attachedImages.length === 0) return

    // Create conversation if none exists
    let convId = activeConversationId
    if (!convId) {
      const newConv: Conversation = {
        id: Date.now().toString(),
        title: input.trim().slice(0, 30) + (input.length > 30 ? "..." : ""),
        messages: [],
        createdAt: new Date()
      }
      setConversations(prev => [newConv, ...prev])
      convId = newConv.id
      setActiveConversationId(convId)
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      images: attachedImages,
      timestamp: new Date(),
    }

    // Update conversation with user message and title
    setConversations(prev => prev.map(conv => {
      if (conv.id === convId) {
        const newTitle = conv.messages.length === 0
          ? input.trim().slice(0, 30) + (input.length > 30 ? "..." : "")
          : conv.title
        return {
          ...conv,
          title: newTitle,
          messages: [...conv.messages, userMessage]
        }
      }
      return conv
    }))

    setInput("")
    setAttachedImages([])
    setIsTyping(true)
    setShowPrompts(false)

    const imagesForBackend = userMessage.images?.map(img => ({
      mimeType: img.mimeType,
      data: img.data.split(',')[1]
    }))

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      const response = await fetch(`${apiUrl}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({
          message: input.trim(),
          images: imagesForBackend,
          conversationId: conversations.find(c => c.id === convId)?.backendConversationId || undefined
        })
      })

      const data = await response.json()

      // Store the backend conversationId for future messages
      const backendConvId = data.success ? data.data.conversationId : undefined

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.success ? data.data.message : "Something went wrong. Please try again.",
        timestamp: new Date(),
      }

      setConversations(prev => prev.map(conv => {
        if (conv.id === convId) {
          return {
            ...conv,
            backendConversationId: backendConvId || conv.backendConversationId,
            messages: [...conv.messages, aiMessage]
          }
        }
        return conv
      }))
    } catch (error) {
      console.error('Chat error', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Could not connect to the server. Please make sure the backend is running.",
        timestamp: new Date(),
      }
      setConversations(prev => prev.map(conv => {
        if (conv.id === convId) {
          return {
            ...conv,
            messages: [...conv.messages, errorMessage]
          }
        }
        return conv
      }))
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handlePromptClick = (prompt: string) => {
    setInput(prompt)
    setShowPrompts(false)
    inputRef.current?.focus()
  }

  return (
    <div className="flex h-[calc(100vh-80px)]">
      {/* Chat History Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r bg-muted/20 flex flex-col overflow-hidden"
          >
            {/* Sidebar Header */}
            <div className="p-3 border-b flex items-center justify-between">
              <h2 className="font-semibold text-sm flex items-center gap-2">
                <History className="h-4 w-4" />
                Chat History
              </h2>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={createNewConversation}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {conversations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No conversations yet</p>
                  <p className="text-xs mt-1">Start chatting to see history</p>
                </div>
              ) : (
                conversations.map(conv => (
                  <div
                    key={conv.id}
                    className={`group flex items-center gap-2 p-3 rounded-xl cursor-pointer transition-all ${conv.id === activeConversationId
                      ? 'bg-primary/10 border border-primary/20'
                      : 'hover:bg-muted'
                      }`}
                    onClick={() => setActiveConversationId(conv.id)}
                  >
                    <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{conv.title}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {conv.messages.length} messages
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteConversation(conv.id)
                      }}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </div>

            {/* Sidebar Footer */}
            <div className="p-3 border-t text-xs text-muted-foreground text-center">
              Conversations saved locally
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header with Toggle */}
        <div className="h-12 border-b flex items-center px-4 gap-2 bg-background/50">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setShowSidebar(!showSidebar)}
          >
            {showSidebar ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            {currentConversation?.title || "New Chat"}
          </span>
        </div>

        {/* Messages Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            // Empty State - Welcome Screen
            <div className="h-full flex flex-col items-center justify-center px-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center max-w-md"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-6 border border-primary/20">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-2xl font-semibold mb-2">How can I help you today?</h1>
                <p className="text-muted-foreground mb-8">
                  Ask me anything about your studies - I'll explain it simply and clearly.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {quickPrompts.map((item, index) => (
                    <motion.button
                      key={item.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handlePromptClick(item.prompt)}
                      className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-all text-left group border border-transparent hover:border-border"
                    >
                      <div className="h-9 w-9 rounded-lg bg-background flex items-center justify-center shrink-0 border">
                        <item.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <span className="text-sm">{item.label}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </div>
          ) : (
            // Messages List
            <div className="max-w-3xl mx-auto py-6 px-4">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-6"
                  >
                    <div className={`flex gap-4 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                      <Avatar className="h-8 w-8 shrink-0 mt-1">
                        <AvatarFallback className={message.role === "assistant"
                          ? "bg-gradient-to-br from-primary/20 to-primary/5 text-primary border border-primary/20"
                          : "bg-muted"}>
                          {message.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`flex-1 ${message.role === "user" ? "text-right" : ""}`}>
                        <div className={`inline-block text-left rounded-2xl px-4 py-3 max-w-full ${message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                          }`}>
                          <div className="text-sm whitespace-pre-wrap leading-relaxed">
                            {message.content}
                          </div>
                          {message.images && message.images.length > 0 && (
                            <div className="mt-3 flex gap-2 flex-wrap">
                              {message.images.map((img, idx) => (
                                <div key={idx} className="relative h-24 w-24 rounded-lg overflow-hidden border">
                                  <img src={img.data} alt="Attachment" className="h-full w-full object-cover" />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 mb-6"
                >
                  <Avatar className="h-8 w-8 shrink-0 mt-1">
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary border border-primary/20">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <div className="flex gap-1.5">
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0 }} className="h-2 w-2 rounded-full bg-muted-foreground" />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }} className="h-2 w-2 rounded-full bg-muted-foreground" />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }} className="h-2 w-2 rounded-full bg-muted-foreground" />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Input Area - Fixed at Bottom */}
        <div className="border-t bg-background/80 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto p-4">
            {/* Image Previews */}
            {attachedImages.length > 0 && (
              <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
                {attachedImages.map((img, idx) => (
                  <div key={idx} className="relative h-16 w-16 shrink-0 rounded-xl overflow-hidden border group">
                    <img src={img.data} alt="Preview" className="h-full w-full object-cover" />
                    <button
                      onClick={() => removeImage(idx)}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Prompts Dropdown */}
            <AnimatePresence>
              {showPrompts && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mb-3 p-2 rounded-xl border bg-card shadow-lg"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {quickPrompts.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => handlePromptClick(item.prompt)}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors text-left text-sm"
                      >
                        <item.icon className="h-4 w-4 text-muted-foreground" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Input */}
            <form onSubmit={handleSubmit}>
              <div className="flex items-end gap-2 p-2 rounded-2xl border bg-muted/30 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                {/* Plus Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 shrink-0 rounded-xl"
                  onClick={() => setShowPrompts(!showPrompts)}
                >
                  <Plus className={`h-5 w-5 transition-transform ${showPrompts ? 'rotate-45' : ''}`} />
                </Button>

                {/* Text Input */}
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything"
                  rows={1}
                  className="flex-1 bg-transparent border-0 resize-none focus:outline-none py-2.5 text-sm min-h-[40px] max-h-[200px]"
                />

                {/* Attach Button */}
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
                  className="h-10 w-10 shrink-0 rounded-xl"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="h-5 w-5" />
                </Button>

                {/* Send Button */}
                <Button
                  type="submit"
                  size="icon"
                  className="h-10 w-10 shrink-0 rounded-xl"
                  disabled={(!input.trim() && attachedImages.length === 0) || isTyping}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <p className="text-xs text-center text-muted-foreground mt-3">
              Gradia AI can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
