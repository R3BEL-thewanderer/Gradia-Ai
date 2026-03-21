import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Play, Check, X, ChevronLeft, ChevronRight, Sparkles, MoreVertical } from 'lucide-react';

interface Deck {
  id: number;
  name: string;
  subject: string;
  totalCards: number;
  newCards: number;
  learning: number;
  mastered: number;
  lastStudied: string;
}

const FlashcardsPage = () => {
  const [decks] = useState<Deck[]>([
    { id: 1, name: 'Cell Biology', subject: 'Biology 101', totalCards: 45, newCards: 12, learning: 18, mastered: 15, lastStudied: '2 hours ago' },
    { id: 2, name: 'Organic Chemistry', subject: 'Chemistry', totalCards: 78, newCards: 25, learning: 30, mastered: 23, lastStudied: '1 day ago' },
    { id: 3, name: 'Calculus Formulas', subject: 'Advanced Math', totalCards: 32, newCards: 5, learning: 12, mastered: 15, lastStudied: '3 days ago' },
    { id: 4, name: 'World History Dates', subject: 'History', totalCards: 56, newCards: 20, learning: 22, mastered: 14, lastStudied: '5 days ago' },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [currentDeck, setCurrentDeck] = useState<Deck | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const filteredDecks = decks.filter(deck =>
    deck.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deck.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startStudying = (deck: Deck) => {
    setCurrentDeck(deck);
    setIsStudyMode(true);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const nextCard = () => {
    if (currentDeck && currentCardIndex < currentDeck.totalCards - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  if (isStudyMode && currentDeck) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setIsStudyMode(false)}
            className="flex items-center gap-2 text-[rgba(246,247,251,0.6)] hover:text-[#F6F7FB] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to decks
          </button>
          <div className="text-center">
            <p className="text-[#F6F7FB] font-semibold">{currentDeck.name}</p>
            <p className="text-sm text-[rgba(246,247,251,0.5)]">
              Card {currentCardIndex + 1} of {currentDeck.totalCards}
            </p>
          </div>
          <div className="w-20" />
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-[rgba(246,247,251,0.1)] rounded-full mb-8 overflow-hidden">
          <motion.div
            className="h-full bg-[#F4B23A] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentCardIndex + 1) / currentDeck.totalCards) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Flashcard */}
        <div className="flex-1 flex items-center justify-center">
          <div className="relative w-full max-w-2xl aspect-[3/2]" style={{ perspective: '1000px' }}>
            <motion.div
              className="w-full h-full relative cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.4, type: 'spring', stiffness: 260, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Front */}
              <div
                className="absolute inset-0 bg-gradient-to-br from-[#F4B23A] to-[#d99a2b] rounded-3xl p-8 flex flex-col items-center justify-center shadow-xl"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <p className="text-[rgba(43,60,67,0.6)] text-sm mb-4">Question</p>
                <p className="text-[#2B3C43] text-2xl font-semibold text-center">
                  What is the primary function of mitochondria in a cell?
                </p>
                <p className="text-[rgba(43,60,67,0.5)] text-sm mt-8">Click to flip</p>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 bg-[rgba(246,247,251,0.95)] rounded-3xl p-8 flex flex-col items-center justify-center shadow-xl"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <p className="text-[rgba(43,60,67,0.6)] text-sm mb-4">Answer</p>
                <p className="text-[#2B3C43] text-2xl font-semibold text-center">
                  Mitochondria are the powerhouse of the cell, producing ATP through cellular respiration.
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={prevCard}
            disabled={currentCardIndex === 0}
            className="p-3 rounded-xl bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] disabled:opacity-30 hover:bg-[rgba(246,247,251,0.12)] transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="flex gap-3">
            <button className="px-6 py-3 rounded-xl bg-red-500/20 text-red-400 font-medium flex items-center gap-2 hover:bg-red-500/30 transition-colors">
              <X className="w-5 h-5" />
              Again
            </button>
            <button className="px-6 py-3 rounded-xl bg-green-500/20 text-green-400 font-medium flex items-center gap-2 hover:bg-green-500/30 transition-colors">
              <Check className="w-5 h-5" />
              Got it
            </button>
          </div>

          <button
            onClick={nextCard}
            disabled={currentCardIndex === currentDeck.totalCards - 1}
            className="p-3 rounded-xl bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] disabled:opacity-30 hover:bg-[rgba(246,247,251,0.12)] transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F6F7FB]">Flashcards</h1>
          <p className="text-[rgba(246,247,251,0.6)]">Master topics with spaced repetition</p>
        </div>
        <button className="px-5 py-2.5 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_8px30px_rgba(244,178,58,0.35)] transition-all">
          <Sparkles className="w-5 h-5" />
          Generate with AI
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search decks..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A] transition-colors"
          />
        </div>
        <button className="px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.08)] transition-colors">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Decks grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDecks.map((deck, index) => (
          <motion.div
            key={deck.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-5 border border-[rgba(246,247,251,0.08)] hover:border-[rgba(246,247,251,0.15)] transition-colors group"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs text-[rgba(246,247,251,0.5)] mb-1">{deck.subject}</p>
                <h3 className="text-lg font-semibold text-[#F6F7FB]">{deck.name}</h3>
              </div>
              <button className="p-2 rounded-lg text-[rgba(246,247,251,0.4)] hover:bg-[rgba(246,247,251,0.08)] hover:text-[#F6F7FB] transition-colors opacity-0 group-hover:opacity-100">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            {/* Progress stats */}
            <div className="flex gap-2 mb-4">
              <div className="flex-1 text-center p-2 rounded-lg bg-blue-500/10">
                <p className="text-lg font-bold text-blue-400">{deck.newCards}</p>
                <p className="text-xs text-[rgba(246,247,251,0.5)]">New</p>
              </div>
              <div className="flex-1 text-center p-2 rounded-lg bg-yellow-500/10">
                <p className="text-lg font-bold text-yellow-400">{deck.learning}</p>
                <p className="text-xs text-[rgba(246,247,251,0.5)]">Learning</p>
              </div>
              <div className="flex-1 text-center p-2 rounded-lg bg-green-500/10">
                <p className="text-lg font-bold text-green-400">{deck.mastered}</p>
                <p className="text-xs text-[rgba(246,247,251,0.5)]">Mastered</p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <p className="text-xs text-[rgba(246,247,251,0.4)]">
                Last studied {deck.lastStudied}
              </p>
              <button
                onClick={() => startStudying(deck)}
                className="px-4 py-2 rounded-lg bg-[#F4B23A] text-[#2B3C43] text-sm font-medium flex items-center gap-2 hover:bg-[#e5a335] transition-colors"
              >
                <Play className="w-4 h-4" />
                Study
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default FlashcardsPage;
