import { useRef, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Target, ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface QuizSectionProps {
  className?: string;
}

const QuizSection = ({ className = '' }: QuizSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const image = imageRef.current;
    const headline = headlineRef.current;
    const body = bodyRef.current;
    const cta = ctaRef.current;

    if (!section || !image || !headline || !body || !cta) return;

    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
        },
      });

      // ENTRANCE (0% - 30%)
      scrollTl
        .fromTo(
          image,
          { x: '60vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          headline,
          { x: '-40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          body,
          { x: '-40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0.06
        )
        .fromTo(
          cta,
          { y: '18vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.1
        );

      // SETTLE (30% - 70%): Hold

      // EXIT (70% - 100%)
      scrollTl
        .fromTo(
          [headline, body, cta],
          { x: 0, opacity: 1 },
          { x: '-18vw', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          image,
          { x: 0, opacity: 1 },
          { x: '14vw', opacity: 0.35, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  const quizOptions = [
    'Mitochondria',
    'Nucleus',
    'Ribosome',
    'Endoplasmic Reticulum',
  ];

  return (
    <section
      ref={sectionRef}
      className={`pinned-section bg-[#2B3C43] ${className}`}
    >
      {/* Left content panel */}
      <div
        ref={contentRef}
        className="content-panel left-0 w-[48vw] bg-[#2B3C43]"
      >
        <div className="max-w-[36vw] pl-[8vw]">
          {/* Icon badge */}
          <div className="w-14 h-14 rounded-2xl bg-[rgba(244,178,58,0.15)] flex items-center justify-center mb-8">
            <Target className="w-7 h-7 text-[#F4B23A]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Build quizzes in
            <br />
            <span className="text-[#F4B23A]">seconds.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.85)] mb-10 max-w-[32vw]"
          >
            Choose a topic, set the difficulty, and let AI generate questions 
            that actually test what you need to know. Multiple choice, true/false, 
            and short answer formats.
          </p>

          {/* Question types */}
          <div className="flex flex-wrap gap-3 mb-10">
            {['Multiple Choice', 'True/False', 'Short Answer', 'Fill in Blank'].map((type, index) => (
              <span
                key={index}
                className="px-4 py-2 rounded-full bg-[rgba(246,247,251,0.08)] text-[rgba(246,247,251,0.8)] text-sm border border-[rgba(246,247,251,0.1)]"
              >
                {type}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div ref={ctaRef}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-primary flex items-center gap-2"
            >
              Create a Quiz
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Right image panel */}
      <div
        ref={imageRef}
        className="photo-panel left-[48vw] w-[52vw] gradient-bg-1"
      >
        <div className="w-full h-full flex items-center justify-center p-12">
          {/* Quiz interface mockup */}
          <div className="w-full max-w-md bg-[rgba(43,60,67,0.95)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(246,247,251,0.1)]">
            {/* Quiz header */}
            <div className="px-6 py-4 bg-[rgba(246,247,251,0.05)] border-b border-[rgba(246,247,251,0.1)] flex items-center justify-between">
              <div>
                <p className="text-[#F6F7FB] font-semibold text-sm">Biology Quiz</p>
                <p className="text-[rgba(246,247,251,0.5)] text-xs">Question 3 of 10</p>
              </div>
              <div className="flex items-center gap-2 text-[rgba(246,247,251,0.6)]">
                <Clock className="w-4 h-4" />
                <span className="text-sm">04:32</span>
              </div>
            </div>

            {/* Question */}
            <div className="p-6">
              <p className="text-[#F6F7FB] text-lg font-medium mb-6">
                Which organelle is known as the "powerhouse of the cell"?
              </p>

              {/* Options */}
              <div className="space-y-3">
                {quizOptions.map((option, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setSelectedOption(index)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 transition-all duration-300 ${
                      selectedOption === index
                        ? 'border-[#F4B23A] bg-[rgba(244,178,58,0.15)]'
                        : 'border-[rgba(246,247,251,0.15)] bg-[rgba(246,247,251,0.05)] hover:bg-[rgba(246,247,251,0.08)]'
                    }`}
                  >
                    {selectedOption === index ? (
                      <CheckCircle2 className="w-5 h-5 text-[#F4B23A]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                    )}
                    <span className={`text-sm ${selectedOption === index ? 'text-[#F6F7FB]' : 'text-[rgba(246,247,251,0.8)]'}`}>
                      {option}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Progress bar */}
            <div className="px-6 pb-6">
              <div className="h-2 bg-[rgba(246,247,251,0.1)] rounded-full overflow-hidden">
                <div className="w-[30%] h-full bg-[#F4B23A] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default QuizSection;
