import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { MessageSquare, ArrowRight, Upload, Zap } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface AIChatSectionProps {
  className?: string;
}

const AIChatSection = ({ className = '' }: AIChatSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const image = imageRef.current;
    const content = contentRef.current;
    const headline = headlineRef.current;
    const body = bodyRef.current;
    const cta = ctaRef.current;

    if (!section || !image || !content || !headline || !body || !cta) return;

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
          { x: '-60vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          headline,
          { x: '40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(
          body,
          { x: '40vw', opacity: 0 },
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
          { x: '18vw', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          image,
          { x: 0, opacity: 1 },
          { x: '-14vw', opacity: 0.35, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`pinned-section bg-[#7FA1B5] ${className}`}
    >
      {/* Left image panel */}
      <div
        ref={imageRef}
        className="photo-panel left-0 w-[52vw] gradient-bg-2"
      >
        <div className="w-full h-full flex items-center justify-center p-12">
          {/* Chat interface mockup */}
          <div className="w-full max-w-md bg-[rgba(43,60,67,0.9)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(246,247,251,0.1)]">
            {/* Chat header */}
            <div className="px-6 py-4 bg-[rgba(246,247,251,0.05)] border-b border-[rgba(246,247,251,0.1)] flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F4B23A] flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-[#2B3C43]" />
              </div>
              <div>
                <p className="text-[#F6F7FB] font-semibold text-sm">Gradia AI</p>
                <p className="text-[rgba(246,247,251,0.5)] text-xs">Online</p>
              </div>
            </div>

            {/* Chat messages */}
            <div className="p-6 space-y-4">
              {/* AI message */}
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F4B23A] flex-shrink-0 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-[#2B3C43]" />
                </div>
                <div className="bg-[rgba(246,247,251,0.1)] rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%]">
                  <p className="text-[#F6F7FB] text-sm">
                    Hi! I'm your AI study companion. Upload your notes or ask me anything about your coursework.
                  </p>
                </div>
              </div>

              {/* User message */}
              <div className="flex gap-3 justify-end">
                <div className="bg-[#F4B23A] rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%]">
                  <p className="text-[#2B3C43] text-sm font-medium">
                    Explain photosynthesis in simple terms
                  </p>
                </div>
              </div>

              {/* AI response */}
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F4B23A] flex-shrink-0 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-[#2B3C43]" />
                </div>
                <div className="bg-[rgba(246,247,251,0.1)] rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                  <p className="text-[#F6F7FB] text-sm">
                    Photosynthesis is how plants make their food! They use sunlight, water, and CO₂ to create glucose (sugar) and release oxygen. Think of it as nature's solar-powered kitchen 🌱
                  </p>
                </div>
              </div>
            </div>

            {/* Chat input */}
            <div className="px-6 py-4 border-t border-[rgba(246,247,251,0.1)]">
              <div className="flex items-center gap-3">
                <button className="p-2 rounded-full hover:bg-[rgba(246,247,251,0.1)] transition-colors">
                  <Upload className="w-5 h-5 text-[rgba(246,247,251,0.5)]" />
                </button>
                <div className="flex-1 bg-[rgba(246,247,251,0.08)] rounded-full px-4 py-2.5">
                  <span className="text-[rgba(246,247,251,0.4)] text-sm">Type a message...</span>
                </div>
                <button className="p-2 rounded-full bg-[#F4B23A]">
                  <ArrowRight className="w-5 h-5 text-[#2B3C43]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right content panel */}
      <div
        ref={contentRef}
        className="content-panel left-[52vw] w-[48vw] bg-[#7FA1B5]"
      >
        <div className="max-w-[36vw] pl-[2vw]">
          {/* Icon badge */}
          <div className="w-14 h-14 rounded-2xl bg-[rgba(246,247,251,0.15)] flex items-center justify-center mb-8">
            <MessageSquare className="w-7 h-7 text-[#F6F7FB]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Ask anything.
            <br />
            <span className="text-[#2B3C43]">Learn everything.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.9)] mb-10 max-w-[32vw]"
          >
            Upload notes, paste a topic, or just talk. Gradia explains concepts, 
            checks your understanding, and keeps the conversation going. 
            It's like having a personal tutor available 24/7.
          </p>

          {/* Features list */}
          <div className="space-y-4 mb-10">
            {[
              'Upload PDFs, images, and documents',
              'Get instant explanations with examples',
              'Follow-up questions encouraged',
              'Context-aware responses',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[rgba(244,178,58,0.3)] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#F4B23A]" />
                </div>
                <span className="text-[rgba(246,247,251,0.85)] text-sm">{feature}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div ref={ctaRef}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-primary flex items-center gap-2 bg-[#2B3C43] text-[#F6F7FB] hover:bg-[#3a4f58]"
            >
              Try AI Chat
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIChatSection;
