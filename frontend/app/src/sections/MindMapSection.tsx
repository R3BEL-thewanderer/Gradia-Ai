import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Network, ArrowRight, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface MindMapSectionProps {
  className?: string;
}

const MindMapSection = ({ className = '' }: MindMapSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const image = imageRef.current;
    const headline = headlineRef.current;
    const body = bodyRef.current;
    const cta = ctaRef.current;
    const svg = svgRef.current;

    if (!section || !image || !headline || !body || !cta || !svg) return;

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
          svg,
          { scale: 0.9, opacity: 0 },
          { scale: 1, opacity: 1, ease: 'none' },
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
          svg,
          { opacity: 1 },
          { opacity: 0, ease: 'power2.in' },
          0.75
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
          {/* Mind map visualization */}
          <div className="relative w-full max-w-lg">
            <svg
              ref={svgRef}
              viewBox="0 0 400 350"
              className="w-full h-auto"
            >
              {/* Connection lines */}
              <line x1="200" y1="175" x2="200" y2="80" stroke="rgba(246,247,251,0.4)" strokeWidth="2" />
              <line x1="200" y1="175" x2="320" y2="140" stroke="rgba(246,247,251,0.3)" strokeWidth="2" />
              <line x1="200" y1="175" x2="320" y2="210" stroke="rgba(246,247,251,0.3)" strokeWidth="2" />
              <line x1="200" y1="175" x2="200" y2="270" stroke="rgba(246,247,251,0.3)" strokeWidth="2" />
              <line x1="200" y1="175" x2="80" y2="210" stroke="rgba(246,247,251,0.3)" strokeWidth="2" />
              <line x1="200" y1="175" x2="80" y2="140" stroke="rgba(246,247,251,0.3)" strokeWidth="2" />

              {/* Sub-connections */}
              <line x1="200" y1="80" x2="160" y2="50" stroke="rgba(246,247,251,0.2)" strokeWidth="1.5" />
              <line x1="200" y1="80" x2="240" y2="50" stroke="rgba(246,247,251,0.2)" strokeWidth="1.5" />
              <line x1="320" y1="140" x2="360" y2="120" stroke="rgba(246,247,251,0.2)" strokeWidth="1.5" />
              <line x1="320" y1="210" x2="360" y2="230" stroke="rgba(246,247,251,0.2)" strokeWidth="1.5" />

              {/* Central node */}
              <circle cx="200" cy="175" r="35" fill="#F4B23A" />
              <text x="200" y="180" textAnchor="middle" fill="#2B3C43" fontSize="12" fontWeight="600">
                Topic
              </text>

              {/* Branch nodes */}
              <circle cx="200" cy="80" r="22" fill="rgba(246,247,251,0.9)" />
              <text x="200" y="84" textAnchor="middle" fill="#2B3C43" fontSize="9" fontWeight="500">
                Concept A
              </text>

              <circle cx="320" cy="140" r="22" fill="rgba(246,247,251,0.85)" />
              <text x="320" y="144" textAnchor="middle" fill="#2B3C43" fontSize="9" fontWeight="500">
                Concept B
              </text>

              <circle cx="320" cy="210" r="22" fill="rgba(246,247,251,0.85)" />
              <text x="320" y="214" textAnchor="middle" fill="#2B3C43" fontSize="9" fontWeight="500">
                Concept C
              </text>

              <circle cx="200" cy="270" r="22" fill="rgba(246,247,251,0.8)" />
              <text x="200" y="274" textAnchor="middle" fill="#2B3C43" fontSize="9" fontWeight="500">
                Concept D
              </text>

              <circle cx="80" cy="210" r="22" fill="rgba(246,247,251,0.8)" />
              <text x="80" y="214" textAnchor="middle" fill="#2B3C43" fontSize="9" fontWeight="500">
                Concept E
              </text>

              <circle cx="80" cy="140" r="22" fill="rgba(246,247,251,0.85)" />
              <text x="80" y="144" textAnchor="middle" fill="#2B3C43" fontSize="9" fontWeight="500">
                Concept F
              </text>

              {/* Leaf nodes */}
              <circle cx="160" cy="50" r="12" fill="rgba(244,178,58,0.4)" />
              <circle cx="240" cy="50" r="12" fill="rgba(244,178,58,0.4)" />
              <circle cx="360" cy="120" r="12" fill="rgba(244,178,58,0.3)" />
              <circle cx="360" cy="230" r="12" fill="rgba(244,178,58,0.3)" />
            </svg>

            {/* Controls */}
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button className="p-2 rounded-lg bg-[rgba(43,60,67,0.8)] text-[#F6F7FB] hover:bg-[rgba(43,60,67,0.95)] transition-colors">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg bg-[rgba(43,60,67,0.8)] text-[#F6F7FB] hover:bg-[rgba(43,60,67,0.95)] transition-colors">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg bg-[rgba(43,60,67,0.8)] text-[#F6F7FB] hover:bg-[rgba(43,60,67,0.95)] transition-colors">
                <Maximize2 className="w-4 h-4" />
              </button>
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
            <Network className="w-7 h-7 text-[#F6F7FB]" />
          </div>

          {/* Headline */}
          <h2
            ref={headlineRef}
            className="gradia-headline text-[#F6F7FB] mb-6"
          >
            See the big
            <br />
            <span className="text-[#2B3C43]">picture.</span>
          </h2>

          {/* Body */}
          <p
            ref={bodyRef}
            className="gradia-body text-[rgba(246,247,251,0.9)] mb-10 max-w-[32vw]"
          >
            Turn any topic into a clear, branching map. Connect ideas, spot gaps, 
            and study with confidence. Visual learners rejoice—complex concepts 
            become crystal clear.
          </p>

          {/* Features */}
          <div className="grid grid-cols-2 gap-4 mb-10">
            {[
              'Auto-generate from any topic',
              'Expandable nodes',
              'Export as image/PDF',
              'Color-coded branches',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#F4B23A]" />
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
              Make a Mind Map
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MindMapSection;
