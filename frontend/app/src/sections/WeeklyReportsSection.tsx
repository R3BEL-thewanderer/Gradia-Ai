import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { FileText, ArrowRight, Sparkles, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface WeeklyReportsSectionProps {
  className?: string;
}

const WeeklyReportsSection = ({ className = '' }: WeeklyReportsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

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

  const reportInsights = [
    {
      icon: CheckCircle2,
      type: 'success',
      title: 'Strong Performance',
      description: 'Biology flashcard mastery up 23%',
    },
    {
      icon: AlertTriangle,
      type: 'warning',
      title: 'Area to Improve',
      description: 'Math quiz scores dropped slightly',
    },
    {
      icon: Lightbulb,
      type: 'tip',
      title: 'AI Recommendation',
      description: 'Add 15 min daily review for Chemistry',
    },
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
            <FileText className="w-7 h-7 text-[#F4B23A]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Your week, reviewed
            <br />
            <span className="text-[#F4B23A]">by AI.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.85)] mb-10 max-w-[32vw]"
          >
            Every week, Gradia summarizes what you completed, highlights weak 
            spots, and suggests a plan for the days ahead. Personalized insights 
            powered by Google Gemini AI.
          </p>

          {/* Report features */}
          <div className="space-y-3 mb-10">
            {[
              'Weekly progress summary',
              'Identified knowledge gaps',
              'Personalized study plan',
              'Achievement badges earned',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-[#F4B23A]" />
                <span className="text-[rgba(246,247,251,0.85)] text-sm">{feature}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div ref={ctaRef}>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="gradia-btn-primary flex items-center gap-2"
            >
              See a Sample Report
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
          {/* Weekly report mockup */}
          <div className="w-full max-w-md bg-[rgba(43,60,67,0.95)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(246,247,251,0.1)]">
            {/* Header */}
            <div className="px-6 py-4 bg-[rgba(246,247,251,0.05)] border-b border-[rgba(246,247,251,0.1)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4B23A] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#2B3C43]" />
                </div>
                <div>
                  <p className="text-[#F6F7FB] font-semibold text-sm">Weekly Report</p>
                  <p className="text-[rgba(246,247,251,0.5)] text-xs">Jan 8 - Jan 14, 2026</p>
                </div>
              </div>
            </div>

            {/* Summary stats */}
            <div className="px-6 py-4 grid grid-cols-3 gap-4 border-b border-[rgba(246,247,251,0.08)]">
              <div className="text-center">
                <p className="text-2xl font-bold text-[#F4B23A]">18.5h</p>
                <p className="text-xs text-[rgba(246,247,251,0.5)]">Study Time</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-[#7FA1B5]">142</p>
                <p className="text-xs text-[rgba(246,247,251,0.5)]">Cards Reviewed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-[#F6F7FB]">5</p>
                <p className="text-xs text-[rgba(246,247,251,0.5)]">Quizzes</p>
              </div>
            </div>

            {/* Insights */}
            <div className="p-6 space-y-3">
              <p className="text-sm text-[rgba(246,247,251,0.6)] mb-3">AI Insights</p>
              {reportInsights.map((insight, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border ${
                    insight.type === 'success'
                      ? 'border-green-500/20 bg-green-500/5'
                      : insight.type === 'warning'
                      ? 'border-yellow-500/20 bg-yellow-500/5'
                      : 'border-[#F4B23A]/20 bg-[#F4B23A]/5'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <insight.icon
                      className={`w-5 h-5 mt-0.5 ${
                        insight.type === 'success'
                          ? 'text-green-400'
                          : insight.type === 'warning'
                          ? 'text-yellow-400'
                          : 'text-[#F4B23A]'
                      }`}
                    />
                    <div>
                      <p className="text-[#F6F7FB] text-sm font-medium">{insight.title}</p>
                      <p className="text-[rgba(246,247,251,0.6)] text-xs mt-0.5">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WeeklyReportsSection;
