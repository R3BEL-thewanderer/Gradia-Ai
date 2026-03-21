"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    MessageCircle, X, Send, Sparkles, Loader2,
    History, Plus, Trash2, Maximize2, Minimize2, GripVertical
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Message {
    id: string
    role: "user" | "assistant"
    content: string
    timestamp: Date
}

interface ChatSession {
    id: string
    title: string
    messages: Message[]
    createdAt: Date
}

const SESSION_STORAGE_KEY = "gradia_help_bot_sessions"
const ACTIVE_SESSION_KEY = "gradia_help_bot_active"

export function FloatingHelpBot() {
    const [isOpen, setIsOpen] = useState(false)
    const [showHistory, setShowHistory] = useState(false)
    const [sessions, setSessions] = useState<ChatSession[]>([])
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isExpanded, setIsExpanded] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // Get current session
    const currentSession = sessions.find(s => s.id === activeSessionId)
    const messages = currentSession?.messages || []

    // Load sessions from sessionStorage on mount
    useEffect(() => {
        const savedSessions = sessionStorage.getItem(SESSION_STORAGE_KEY)
        const savedActiveId = sessionStorage.getItem(ACTIVE_SESSION_KEY)

        if (savedSessions) {
            const parsed = JSON.parse(savedSessions)
            setSessions(parsed)
            if (savedActiveId && parsed.find((s: ChatSession) => s.id === savedActiveId)) {
                setActiveSessionId(savedActiveId)
            } else if (parsed.length > 0) {
                setActiveSessionId(parsed[0].id)
            }
        } else {
            // Create initial session
            createNewSession()
        }
    }, [])

    // Save to sessionStorage whenever sessions change
    useEffect(() => {
        if (sessions.length > 0) {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions))
        }
    }, [sessions])

    useEffect(() => {
        if (activeSessionId) {
            sessionStorage.setItem(ACTIVE_SESSION_KEY, activeSessionId)
        }
    }, [activeSessionId])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        if (isOpen) {
            scrollToBottom()
            inputRef.current?.focus()
        }
    }, [isOpen, messages])

    const createNewSession = () => {
        const newSession: ChatSession = {
            id: Date.now().toString(),
            title: "New Chat",
            messages: [{
                id: "welcome",
                role: "assistant",
                content: "👋 Hi! I'm your study helper. Ask me anything - I'll explain it simply!",
                timestamp: new Date()
            }],
            createdAt: new Date()
        }
        setSessions(prev => [newSession, ...prev])
        setActiveSessionId(newSession.id)
        setShowHistory(false)
    }

    const deleteSession = (sessionId: string) => {
        setSessions(prev => {
            const filtered = prev.filter(s => s.id !== sessionId)
            if (activeSessionId === sessionId) {
                setActiveSessionId(filtered[0]?.id || null)
                if (filtered.length === 0) {
                    createNewSession()
                }
            }
            return filtered
        })
    }

    const handleSend = async () => {
        if (!input.trim() || isLoading || !activeSessionId) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input.trim(),
            timestamp: new Date()
        }

        // Update session with user message
        setSessions(prev => prev.map(session => {
            if (session.id === activeSessionId) {
                // Update title from first message
                const newTitle = session.messages.length === 1
                    ? input.trim().slice(0, 30) + (input.length > 30 ? "..." : "")
                    : session.title
                return {
                    ...session,
                    title: newTitle,
                    messages: [...session.messages, userMessage]
                }
            }
            return session
        }))

        setInput("")
        setIsLoading(true)

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
            const response = await fetch(`${apiUrl}/ai/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify({
                    message: `[QUICK HELP] Question: "${input.trim()}" 
          
RULES: Give a SHORT, simple explanation in 2-3 sentences MAX. Use emojis. Use simple words. Be friendly and encouraging!`
                })
            })

            const data = await response.json()

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: data.success
                    ? data.data.message
                    : "Sorry, I couldn't help right now. Try the AI Chat page for more help! 💡",
                timestamp: new Date()
            }

            setSessions(prev => prev.map(session => {
                if (session.id === activeSessionId) {
                    return {
                        ...session,
                        messages: [...session.messages, aiMessage]
                    }
                }
                return session
            }))
        } catch (error) {
            setSessions(prev => prev.map(session => {
                if (session.id === activeSessionId) {
                    return {
                        ...session,
                        messages: [...session.messages, {
                            id: (Date.now() + 1).toString(),
                            role: "assistant",
                            content: "Oops! Something went wrong. Please try again! 🔄",
                            timestamp: new Date()
                        }]
                    }
                }
                return session
            }))
        } finally {
            setIsLoading(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const chatWindowClass = isExpanded
        ? "fixed bottom-6 right-6 z-50 w-[500px] h-[600px]"
        : "fixed bottom-6 right-6 z-50 w-[360px] h-[480px]"

    return (
        <>
            {/* Floating Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="fixed bottom-6 right-6 z-50"
                    >
                        <Button
                            onClick={() => setIsOpen(true)}
                            size="lg"
                            className="h-14 w-14 rounded-full shadow-lg shadow-primary/30 hover:scale-110 transition-transform bg-gradient-to-br from-primary to-primary/80"
                        >
                            <MessageCircle className="h-6 w-6" />
                        </Button>

                        {/* Pulse indicator */}
                        <span className="absolute -top-1 -right-1 h-4 w-4">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500"></span>
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className={`${chatWindowClass} bg-card border border-border rounded-2xl shadow-2xl flex overflow-hidden`}
                    >
                        {/* History Sidebar */}
                        <AnimatePresence>
                            {showHistory && (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 180, opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    className="border-r border-border bg-muted/30 flex flex-col overflow-hidden"
                                >
                                    <div className="p-2 border-b border-border flex items-center justify-between">
                                        <span className="text-xs font-medium">History</span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={createNewSession}
                                        >
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-1 space-y-1">
                                        {sessions.map(session => (
                                            <div
                                                key={session.id}
                                                className={`group flex items-center gap-1 p-2 rounded-lg text-xs cursor-pointer transition-colors ${session.id === activeSessionId
                                                    ? 'bg-primary/20 text-primary'
                                                    : 'hover:bg-muted'
                                                    }`}
                                                onClick={() => {
                                                    setActiveSessionId(session.id)
                                                }}
                                            >
                                                <span className="flex-1 truncate">{session.title}</span>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        deleteSession(session.id)
                                                    }}
                                                >
                                                    <Trash2 className="h-3 w-3 text-destructive" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Main Chat Area */}
                        <div className="flex-1 flex flex-col">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-primary/20 to-chart-2/20 px-4 py-3 flex items-center justify-between border-b border-border">
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setShowHistory(!showHistory)}
                                    >
                                        <History className="h-4 w-4" />
                                    </Button>
                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                                        <Sparkles className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-sm">Quick Help</h3>
                                        <p className="text-[10px] text-muted-foreground">Ask anything! 💡</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        onClick={() => setIsExpanded(!isExpanded)}
                                    >
                                        {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 hover:bg-destructive/20 hover:text-destructive"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {messages.map((msg) => (
                                    <motion.div
                                        key={msg.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${msg.role === 'user'
                                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                                : 'bg-muted rounded-bl-md'
                                                }`}
                                        >
                                            {msg.content}
                                        </div>
                                    </motion.div>
                                ))}

                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-muted px-4 py-2 rounded-2xl rounded-bl-md flex items-center gap-2">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span className="text-xs text-muted-foreground">Thinking...</span>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="p-3 border-t border-border bg-background/50">
                                <div className="flex gap-2">
                                    <Input
                                        ref={inputRef}
                                        placeholder="Ask anything... I'll keep it simple! 😊"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        className="flex-1 h-10 text-sm"
                                        disabled={isLoading}
                                    />
                                    <Button
                                        size="icon"
                                        className="h-10 w-10 bg-gradient-to-br from-primary to-chart-2"
                                        onClick={handleSend}
                                        disabled={!input.trim() || isLoading}
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-2 text-center">
                                    Visit AI Chat for longer conversations
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
