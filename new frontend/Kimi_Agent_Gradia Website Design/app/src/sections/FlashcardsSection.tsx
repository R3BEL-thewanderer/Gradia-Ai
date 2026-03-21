import { useRef, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ArrowRight, RotateCw, Check, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface FlashcardsSectionProps {
  className?: string;
}

const FlashcardsSection = ({ className = '' }: FlashcardsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [isFlipped, setIsFlipped] = useState(false);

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
            <Layers className="w-7 h-7 text-[#F4B23A]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Flashcards that
            <br />
            <span className="text-[#F4B23A]">adapt to you.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.85)] mb-10 max-w-[32vw]"
          >
            Generate decks from any material. Gradia schedules reviews so you 
            remember more—without the overwhelm. Our spaced repetition algorithm 
            optimizes your learning curve.
          </p>

          {/* Stats */}
          <div className="flex gap-8 mb-10">
            <div>
              <p className="text-3xl font-bold text-[#F4B23A]">3x</p>
              <p className="text-sm text-[rgba(246,247,251,0.6)]">Better retention</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#F6F7FB]">85%</p>
              <p className="text-sm text-[rgba(246,247,251,0.6)]">Mastery rate</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#7FA1B5]">Auto</p>
              <p className="text-sm text-[rgba(246,247,251,0.6)]">Scheduling</p>
            </div>
          </div>

          {/* CTA */}
          <div ref={ctaRef}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-primary flex items-center gap-2"
            >
              Create a Deck
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Right image panel */}
      <div
        ref={imageRef}
        className="photo-panel left-[48vw] w-[52vw] gradient-bg-3"
      >
        <div className="w-full h-full flex items-center justify-center p-12">
          {/* Flashcard mockup */}
          <div className="relative">
            {/* Background cards */}
            <div className="absolute -top-4 -left-4 w-80 h-52 bg-[rgba(246,247,251,0.08)] rounded-3xl transform -rotate-6" />
            <div className="absolute -top-2 -left-2 w-80 h-52 bg-[rgba(246,247,251,0.12)] rounded-3xl transform -rotate-3" />
            
            {/* Main flip card */}
            <motion.div
              className="relative w-80 h-52 cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
              whileHover={{ scale: 1.02 }}
            >
              <AnimatePresence mode="wait">
                {!isFlipped ? (
                  <motion.div
                    key="front"
                    initial={{ rotateY: 90 }}
                    animate={{ rotateY: 0 }}
                    exit={{ rotateY: -90 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 bg-gradient-to-br from-[#F4B23A] to-[#d99a2b] rounded-3xl p-8 flex flex-col justify-between shadow-xl"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[rgba(43,60,67,0.6)] text-xs font-medium">Biology • Card 1/20</span>
                      <RotateCw className="w-5 h-5 text-[rgba(43,60,67,0.6)]" />
                    </div>
                    <p className="text-[#2B3C43] text-xl font-semibold text-center">
                      What is the powerhouse of the cell?
                    </p>
                    <p className="text-[rgba(43,60,67,0.6)] text-xs text-center">
                      Click to flip
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ rotateY: -90 }}
                    animate={{ rotateY: 0 }}
                    exit={{ rotateY: 90 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 bg-[rgba(246,247,251,0.95)] rounded-3xl p-8 flex flex-col justify-between shadow-xl"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[rgba(43,60,67,0.6)] text-xs font-medium">Answer</span>
                      <RotateCw className="w-5 h-5 text-[rgba(43,60,67,0.6)]" />
                    </div>
                    <p className="text-[#2B3C43] text-xl font-semibold text-center">
                      Mitochondria
                    </p>
                    <div className="flex justify-center gap-3">
                      <button className="px-4 py-2 rounded-full bg-red-100 text-red-600 text-sm font-medium flex items-center gap-1">
                        <X className="w-4 h-4" /> Again
                      </button>
                      <button className="px-4 py-2 rounded-full bg-green-100 text-green-600 text-sm font-medium flex items-center gap-1">
                        <Check className="w-4 h-4" /> Got it
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Progress indicator */}
            <div className="mt-8 flex items-center gap-3">
              <div className="flex-1 h-2 bg-[rgba(246,247,251,0.1)] rounded-full overflow-hidden">
                <div className="w-[65%] h-full bg-[#F4B23A] rounded-full" />
              </div>
              <span className="text-[rgba(246,247,251,0.6)] text-sm">13/20</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FlashcardsSection;
