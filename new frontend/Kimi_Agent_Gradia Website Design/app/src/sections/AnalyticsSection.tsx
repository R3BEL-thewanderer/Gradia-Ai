import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { BarChart3, ArrowRight, TrendingUp, Award, Clock, Target } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface AnalyticsSectionProps {
  className?: string;
}

const AnalyticsSection = ({ className = '' }: AnalyticsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const image = imageRef.current;
    const headline = headlineRef.current;
    const body = bodyRef.current;
    const cta = ctaRef.current;
    const chart = chartRef.current;

    if (!section || !image || !headline || !body || !cta || !chart) return;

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
        )
        .fromTo(
          chart.querySelectorAll('.chart-bar'),
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, stagger: 0.02, ease: 'none' },
          0.12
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
        )
        .fromTo(
          chart,
          { opacity: 1 },
          { opacity: 0, ease: 'power2.in' },
          0.75
        );
    }, section);

    return () => ctx.revert();
  }, []);

  const chartData = [45, 62, 55, 78, 85, 72, 90];
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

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
          {/* Analytics dashboard mockup */}
          <div className="w-full max-w-lg bg-[rgba(43,60,67,0.95)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(246,247,251,0.1)] p-6">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 rounded-2xl bg-[rgba(246,247,251,0.05)]">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-[#7FA1B5]" />
                  <span className="text-xs text-[rgba(246,247,251,0.5)]">Study Time</span>
                </div>
                <p className="text-2xl font-bold text-[#F6F7FB]">24.5h</p>
                <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" /> +12%
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[rgba(246,247,251,0.05)]">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-[#F4B23A]" />
                  <span className="text-xs text-[rgba(246,247,251,0.5)]">Quiz Score</span>
                </div>
                <p className="text-2xl font-bold text-[#F6F7FB]">87%</p>
                <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" /> +5%
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[rgba(246,247,251,0.05)]">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-[#F4B23A]" />
                  <span className="text-xs text-[rgba(246,247,251,0.5)]">Streak</span>
                </div>
                <p className="text-2xl font-bold text-[#F6F7FB]">12</p>
                <p className="text-xs text-[rgba(246,247,251,0.4)] mt-1">days</p>
              </div>
            </div>

            {/* Chart */}
            <div ref={chartRef} className="p-4 rounded-2xl bg-[rgba(246,247,251,0.05)]">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-[#F6F7FB] font-medium">Weekly Activity</span>
                <span className="text-xs text-[rgba(246,247,251,0.5)]">Hours studied</span>
              </div>
              <div className="flex items-end justify-between h-32 gap-2">
                {chartData.map((value, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className={`chart-bar w-full rounded-t-lg origin-bottom transition-all duration-300 ${
                        index === 6 ? 'bg-[#F4B23A]' : 'bg-[rgba(127,161,181,0.6)]'
                      }`}
                      style={{ height: `${value}%` }}
                    />
                    <span className="text-xs text-[rgba(246,247,251,0.5)]">{days[index]}</span>
                  </div>
                ))}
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
            <BarChart3 className="w-7 h-7 text-[#F6F7FB]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            Track progress.
            <br />
            <span className="text-[#2B3C43]">Spot trends.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.9)] mb-10 max-w-[32vw]"
          >
            See study time, quiz scores, and flashcard mastery at a glance. 
            Use insights to focus where it matters. Data-driven learning 
            for better results.
          </p>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-4 mb-10">
            {[
              { label: 'Study Streak', value: '12 days' },
              { label: 'Cards Mastered', value: '342' },
              { label: 'Quizzes Taken', value: '28' },
              { label: 'Avg. Score', value: '87%' },
            ].map((metric, index) => (
              <div key={index} className="p-4 rounded-xl bg-[rgba(246,247,251,0.1)]">
                <p className="text-xs text-[rgba(246,247,251,0.5)] mb-1">{metric.label}</p>
                <p className="text-lg font-semibold text-[#F6F7FB]">{metric.value}</p>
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
              View Analytics
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnalyticsSection;
