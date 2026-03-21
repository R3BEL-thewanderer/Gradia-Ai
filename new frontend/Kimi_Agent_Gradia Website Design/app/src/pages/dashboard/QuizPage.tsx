import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Clock, CheckCircle2, XCircle, Trophy, ArrowRight, RotateCcw } from 'lucide-react';

interface Question {
  id: number;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
}

interface QuizResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeTaken: number;
}

const QuizPage = () => {
  const [quizState, setQuizState] = useState<'setup' | 'active' | 'result'>('setup');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | number | null>(null);
  const [answers, setAnswers] = useState<(string | number)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  const questions: Question[] = [
    {
      id: 1,
      type: 'multiple_choice',
      question: 'What is the primary function of mitochondria in a cell?',
      options: ['Protein synthesis', 'Energy production', 'Cell division', 'Waste removal'],
      correctAnswer: 1,
      explanation: 'Mitochondria are often called the "powerhouse of the cell" because they produce ATP, the cell\'s main energy currency, through cellular respiration.',
    },
    {
      id: 2,
      type: 'true_false',
      question: 'Photosynthesis occurs only in the leaves of plants.',
      correctAnswer: 'false',
      explanation: 'Photosynthesis can occur in any green part of a plant that contains chlorophyll, including stems and unripe fruits.',
    },
    {
      id: 3,
      type: 'multiple_choice',
      question: 'Which of the following is NOT a type of RNA?',
      options: ['mRNA', 'tRNA', 'rRNA', 'dRNA'],
      correctAnswer: 3,
      explanation: 'The three main types of RNA are messenger RNA (mRNA), transfer RNA (tRNA), and ribosomal RNA (rRNA). dRNA is not a recognized type.',
    },
  ];

  const startQuiz = () => {
    setQuizState('active');
    setCurrentQuestion(0);
    setAnswers([]);
    setTimeLeft(600);
  };

  const handleAnswer = (answer: string | number) => {
    setSelectedAnswer(answer);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (selectedAnswer !== null) {
      setAnswers([...answers, selectedAnswer]);
      setSelectedAnswer(null);
      setShowExplanation(false);

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        setQuizState('result');
      }
    }
  };

  const calculateResult = (): QuizResult => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === questions[index].correctAnswer) {
        correct++;
      }
    });
    return {
      score: Math.round((correct / questions.length) * 100),
      totalQuestions: questions.length,
      correctAnswers: correct,
      timeTaken: 600 - timeLeft,
    };
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (quizState === 'setup') {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#F6F7FB] mb-2">Take a Quiz</h1>
          <p className="text-[rgba(246,247,251,0.6)]">Test your knowledge with AI-generated questions</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-8 border border-[rgba(246,247,251,0.08)]"
        >
          <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">Quiz Settings</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-3">Subject</label>
              <select className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] focus:outline-none focus:border-[#F4B23A]">
                <option>Biology 101</option>
                <option>Chemistry Fundamentals</option>
                <option>Advanced Mathematics</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-3">Number of Questions</label>
              <div className="flex gap-3">
                {[5, 10, 15, 20].map((num) => (
                  <button
                    key={num}
                    className="flex-1 py-3 rounded-xl border border-[rgba(246,247,251,0.2)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.05)] hover:border-[#F4B23A] transition-colors"
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-3">Difficulty</label>
              <div className="flex gap-3">
                {['Easy', 'Medium', 'Hard'].map((diff) => (
                  <button
                    key={diff}
                    className="flex-1 py-3 rounded-xl border border-[rgba(246,247,251,0.2)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.05)] hover:border-[#F4B23A] transition-colors"
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-3">Question Types</label>
              <div className="space-y-2">
                {['Multiple Choice', 'True/False', 'Short Answer'].map((type) => (
                  <label key={type} className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(246,247,251,0.05)] cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-[rgba(246,247,251,0.2)] bg-[rgba(246,247,251,0.05)] text-[#F4B23A] focus:ring-[#F4B23A]" />
                    <span className="text-[#F6F7FB]">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={startQuiz}
              className="w-full py-4 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_8px30px_rgba(244,178,58,0.35)] transition-all"
            >
              <Play className="w-5 h-5" />
              Start Quiz
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (quizState === 'active') {
    const question = questions[currentQuestion];

    return (
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-[rgba(246,247,251,0.5)]">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[#F4B23A]">
            <Clock className="w-5 h-5" />
            <span className="font-mono">{formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-[rgba(246,247,251,0.1)] rounded-full mb-8 overflow-hidden">
          <motion.div
            className="h-full bg-[#F4B23A] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Question */}
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-8 border border-[rgba(246,247,251,0.08)]"
        >
          <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">{question.question}</h2>

          {question.type === 'multiple_choice' && question.options && (
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={showExplanation}
                  className={`w-full p-4 rounded-xl border text-left transition-all ${
                    selectedAnswer === index
                      ? index === question.correctAnswer
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-red-500 bg-red-500/10'
                      : 'border-[rgba(246,247,251,0.15)] bg-[rgba(246,247,251,0.05)] hover:bg-[rgba(246,247,251,0.08)]'
                  } ${showExplanation && index === question.correctAnswer ? 'border-green-500 bg-green-500/10' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[rgba(246,247,251,0.1)] flex items-center justify-center text-sm text-[#F6F7FB]">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-[#F6F7FB]">{option}</span>
                    {showExplanation && index === question.correctAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />
                    )}
                    {showExplanation && selectedAnswer === index && index !== question.correctAnswer && (
                      <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {question.type === 'true_false' && (
            <div className="flex gap-4">
              {['true', 'false'].map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  disabled={showExplanation}
                  className={`flex-1 p-4 rounded-xl border capitalize transition-all ${
                    selectedAnswer === option
                      ? option === question.correctAnswer
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-red-500 bg-red-500/10'
                      : 'border-[rgba(246,247,251,0.15)] bg-[rgba(246,247,251,0.05)] hover:bg-[rgba(246,247,251,0.08)]'
                  } ${showExplanation && option === question.correctAnswer ? 'border-green-500 bg-green-500/10' : ''}`}
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-[#F6F7FB] font-medium">{option}</span>
                    {showExplanation && option === question.correctAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Explanation */}
          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 p-4 rounded-xl bg-[rgba(127,161,181,0.15)] border border-[rgba(127,161,181,0.2)]"
              >
                <p className="text-sm text-[rgba(246,247,251,0.7)] mb-2">Explanation:</p>
                <p className="text-[#F6F7FB]">{question.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next button */}
          {showExplanation && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={nextQuestion}
              className="w-full mt-6 py-4 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-[#e5a335] transition-colors"
            >
              {currentQuestion < questions.length - 1 ? 'Next Question' : 'See Results'}
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          )}
        </motion.div>
      </div>
    );
  }

  // Result state
  const result = calculateResult();

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-8 border border-[rgba(246,247,251,0.08)] text-center"
      >
        <div className="w-20 h-20 rounded-full bg-[#F4B23A] flex items-center justify-center mx-auto mb-6">
          <Trophy className="w-10 h-10 text-[#2B3C43]" />
        </div>

        <h2 className="text-3xl font-bold text-[#F6F7FB] mb-2">Quiz Complete!</h2>
        <p className="text-[rgba(246,247,251,0.6)] mb-8">Here's how you performed</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-xl bg-[rgba(244,178,58,0.1)]">
            <p className="text-3xl font-bold text-[#F4B23A]">{result.score}%</p>
            <p className="text-sm text-[rgba(246,247,251,0.6)]">Score</p>
          </div>
          <div className="p-4 rounded-xl bg-[rgba(127,161,181,0.1)]">
            <p className="text-3xl font-bold text-[#7FA1B5]">
              {result.correctAnswers}/{result.totalQuestions}
            </p>
            <p className="text-sm text-[rgba(246,247,251,0.6)]">Correct</p>
          </div>
          <div className="p-4 rounded-xl bg-[rgba(246,247,251,0.05)]">
            <p className="text-3xl font-bold text-[#F6F7FB]">{formatTime(result.timeTaken)}</p>
            <p className="text-sm text-[rgba(246,247,251,0.6)]">Time</p>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setQuizState('setup')}
            className="flex-1 py-4 bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] font-semibold rounded-xl hover:bg-[rgba(246,247,251,0.12)] transition-colors"
          >
            New Quiz
          </button>
          <button
            onClick={startQuiz}
            className="flex-1 py-4 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-[#e5a335] transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            Retry
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default QuizPage;
