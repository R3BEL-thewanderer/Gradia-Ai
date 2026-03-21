import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Bot, User, Sparkles, MoreVertical, BookOpen } from 'lucide-react';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const AIChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      content: "Hi! I'm your AI study companion. Upload your notes or ask me anything about your coursework. I can help explain concepts, create study materials, or quiz you on any topic!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedContext, setSelectedContext] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: messages.length + 2,
        role: 'assistant',
        content: getAIResponse(input),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const getAIResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    if (lowerInput.includes('photosynthesis')) {
      return "Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to create oxygen and energy in the form of sugar. It's one of the most important biochemical processes on Earth! Would you like me to explain the light-dependent reactions or the Calvin cycle?";
    } else if (lowerInput.includes('mitochondria')) {
      return "Mitochondria are often called the 'powerhouses' of the cell because they generate most of the cell's supply of adenosine triphosphate (ATP), which is used as a source of chemical energy. They have their own DNA and are thought to have originated from free-living prokaryotes!";
    } else if (lowerInput.includes('quiz') || lowerInput.includes('test')) {
      return "I'd be happy to help you prepare for a quiz! I can generate practice questions, explain difficult concepts, or create flashcards. What subject would you like to focus on?";
    }
    return "That's an interesting question! Let me help you understand this better. Could you provide more context about what you're studying? I can also generate flashcards or a mind map on this topic if that would help!";
  };

  const contexts = [
    { id: 'biology', name: 'Biology 101', icon: BookOpen },
    { id: 'math', name: 'Advanced Math', icon: BookOpen },
    { id: 'chemistry', name: 'Chemistry', icon: BookOpen },
  ];

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#F6F7FB]">AI Chat</h1>
          <p className="text-[rgba(246,247,251,0.6)]">Your personal study companion</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Context selector */}
          <select
            value={selectedContext || ''}
            onChange={(e) => setSelectedContext(e.target.value || null)}
            className="px-4 py-2 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] text-sm focus:outline-none focus:border-[#F4B23A]"
          >
            <option value="">All courses</option>
            {contexts.map((ctx) => (
              <option key={ctx.id} value={ctx.id}>
                {ctx.name}
              </option>
            ))}
          </select>
          <button className="p-2 rounded-xl bg-[rgba(246,247,251,0.05)] text-[rgba(246,247,251,0.6)] hover:bg-[rgba(246,247,251,0.1)]">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Chat container */}
      <div className="flex-1 bg-[rgba(246,247,251,0.03)] rounded-2xl border border-[rgba(246,247,251,0.08)] flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'assistant' ? 'bg-[#F4B23A]' : 'bg-[#7FA1B5]'
                  }`}
                >
                  {message.role === 'assistant' ? (
                    <Sparkles className="w-5 h-5 text-[#2B3C43]" />
                  ) : (
                    <User className="w-5 h-5 text-[#F6F7FB]" />
                  )}
                </div>
                <div
                  className={`max-w-[70%] px-5 py-3 rounded-2xl ${
                    message.role === 'assistant'
                      ? 'bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] rounded-tl-sm'
                      : 'bg-[#F4B23A] text-[#2B3C43] rounded-tr-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p
                    className={`text-xs mt-2 ${
                      message.role === 'assistant' ? 'text-[rgba(246,247,251,0.4)]' : 'text-[rgba(43,60,67,0.6)]'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="w-10 h-10 rounded-full bg-[#F4B23A] flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#2B3C43]" />
              </div>
              <div className="bg-[rgba(246,247,251,0.08)] px-5 py-4 rounded-2xl rounded-tl-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-[rgba(246,247,251,0.4)] rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-[rgba(246,247,251,0.4)] rounded-full animate-bounce [animation-delay:0.1s]" />
                  <span className="w-2 h-2 bg-[rgba(246,247,251,0.4)] rounded-full animate-bounce [animation-delay:0.2s]" />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="p-4 border-t border-[rgba(246,247,251,0.08)]">
          <div className="flex items-center gap-3">
            <button className="p-3 rounded-xl bg-[rgba(246,247,251,0.05)] text-[rgba(246,247,251,0.5)] hover:bg-[rgba(246,247,251,0.1)] transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything about your studies..."
              className="flex-1 px-5 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A] transition-colors"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="p-3 rounded-xl bg-[#F4B23A] text-[#2B3C43] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e5a335] transition-colors"
            >
              <Send className="w-5 h-5" />
            </motion.button>
          </div>
          <p className="text-center text-xs text-[rgba(246,247,251,0.4)] mt-3">
            AI can make mistakes. Please verify important information.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIChatPage;
